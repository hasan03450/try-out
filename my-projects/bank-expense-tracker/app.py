import streamlit as st
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime
import calendar
import os
from utils import categorize_transaction, parse_ing_csv, build_spending_summary_for_ai

st.set_page_config(page_title="ING Bank Analyzer", page_icon="💰", layout="wide")

st.markdown("""
<style>
    .main-header {
        font-size: 3rem;
        font-weight: 700;
        color: #FF6200;
        margin-bottom: 0.5rem;
    }
    .sub-header {
        font-size: 1.2rem;
        color: #666;
        margin-bottom: 2rem;
    }
    .metric-card {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 1.5rem;
        border-radius: 10px;
        color: white;
    }
    .month-card {
        background: white;
        border: 1px solid #e0e0e0;
        border-radius: 10px;
        padding: 1.5rem;
        margin-bottom: 1rem;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
</style>
""", unsafe_allow_html=True)

st.markdown('<div class="main-header">💰 ING Bank Transaction Analyzer</div>', unsafe_allow_html=True)
st.markdown('<div class="sub-header">Get insights into your spending and income patterns</div>', unsafe_allow_html=True)

uploaded_file = st.file_uploader("📤 Upload your ING Bank CSV", type=['csv'], help="Upload the CSV file downloaded from your ING mobile app")

if uploaded_file is not None:
    with st.spinner('Processing your transactions...'):
        df_clean = parse_ing_csv(uploaded_file)
    
    if df_clean is not None and len(df_clean) > 0:
        df_clean['Category'] = df_clean['Description'].apply(categorize_transaction)
        df_clean['Type'] = df_clean['Amount'].apply(lambda x: 'Income' if x > 0 else 'Expense')
        df_clean['Month'] = pd.to_datetime(df_clean['Date']).dt.to_period('M')
        df_clean['MonthName'] = pd.to_datetime(df_clean['Date']).dt.strftime('%B %Y')
        df_clean['Year'] = pd.to_datetime(df_clean['Date']).dt.year
        
        st.success(f"✅ Loaded {len(df_clean)} transactions from {df_clean['Date'].min().strftime('%B %Y')} to {df_clean['Date'].max().strftime('%B %Y')}")
        
        st.markdown("---")
        
        total_income = df_clean[df_clean['Amount'] > 0]['Amount'].sum()
        total_expenses = abs(df_clean[df_clean['Amount'] < 0]['Amount'].sum())
        net_balance = total_income - total_expenses
        avg_monthly_expense = total_expenses / df_clean['Month'].nunique()
        
        col1, col2, col3, col4 = st.columns(4)
        
        with col1:
            st.metric("💵 Total Income", f"€{total_income:,.2f}")
        with col2:
            st.metric("💸 Total Expenses", f"€{total_expenses:,.2f}")
        with col3:
            st.metric("💰 Net Balance", f"€{net_balance:,.2f}")
        with col4:
            st.metric("📊 Avg Monthly Expense", f"€{avg_monthly_expense:,.2f}")
        
        st.markdown("---")
        
        tab1, tab2, tab3, tab4 = st.tabs(["📅 Monthly View", "📊 Overview", "📋 All Transactions", "🤖 AI Assistant"])
        
        with tab1:
            st.subheader("Monthly Breakdown")
            
            months_list = sorted(df_clean['Month'].unique(), reverse=True)
            
            for month in months_list:
                month_data = df_clean[df_clean['Month'] == month].copy()
                month_name = month_data['MonthName'].iloc[0]
                
                month_income = month_data[month_data['Amount'] > 0]['Amount'].sum()
                month_expenses = abs(month_data[month_data['Amount'] < 0]['Amount'].sum())
                month_net = month_income - month_expenses
                
                with st.expander(f"📆 {month_name} - Income: €{month_income:,.2f} | Expenses: €{month_expenses:,.2f} | Net: €{month_net:,.2f}", expanded=False):
                    
                    col1, col2, col3 = st.columns(3)
                    with col1:
                        st.metric("Income", f"€{month_income:,.2f}", help="Total money received")
                    with col2:
                        st.metric("Expenses", f"€{month_expenses:,.2f}", help="Total money spent")
                    with col3:
                        net_color = "normal" if month_net >= 0 else "inverse"
                        st.metric("Net", f"€{month_net:,.2f}", delta=f"€{month_net:,.2f}")
                    
                    col1, col2 = st.columns(2)
                    
                    with col1:
                        st.markdown("##### 💸 Expenses by Category")
                        expense_data = month_data[month_data['Amount'] < 0].copy()
                        if len(expense_data) > 0:
                            expense_data['Amount'] = abs(expense_data['Amount'])
                            category_summary = expense_data.groupby('Category')['Amount'].sum().reset_index()
                            category_summary = category_summary.sort_values('Amount', ascending=False)
                            
                            fig = px.pie(category_summary, values='Amount', names='Category', hole=0.3)
                            fig.update_layout(height=300, showlegend=True, margin=dict(l=0, r=0, t=30, b=0))
                            st.plotly_chart(fig, use_container_width=True)
                            
                            for idx, row in category_summary.iterrows():
                                pct = (row['Amount'] / month_expenses) * 100
                                st.write(f"**{row['Category']}**: €{row['Amount']:,.2f} ({pct:.1f}%)")
                        else:
                            st.info("No expenses this month")
                    
                    with col2:
                        st.markdown("##### 💵 Income Sources")
                        income_data = month_data[month_data['Amount'] > 0].copy()
                        if len(income_data) > 0:
                            income_by_cat = income_data.groupby('Category')['Amount'].sum().reset_index()
                            income_by_cat = income_by_cat.sort_values('Amount', ascending=False)
                            
                            fig = px.bar(income_by_cat, x='Amount', y='Category', orientation='h',
                                       color='Amount', color_continuous_scale='Greens')
                            fig.update_layout(height=300, showlegend=False, margin=dict(l=0, r=0, t=30, b=0))
                            st.plotly_chart(fig, use_container_width=True)
                            
                            for idx, row in income_by_cat.iterrows():
                                st.write(f"**{row['Category']}**: €{row['Amount']:,.2f}")
                        else:
                            st.info("No income this month")
                    
                    st.markdown("##### 📋 All Transactions")
                    display_df = month_data[['Date', 'Description', 'Amount', 'Category', 'Type']].copy()
                    display_df['Date'] = display_df['Date'].dt.strftime('%Y-%m-%d')
                    display_df['Amount'] = display_df['Amount'].apply(lambda x: f"€{x:,.2f}")
                    st.dataframe(display_df, use_container_width=True, height=300)
        
        with tab2:
            st.subheader("Overall Financial Overview")
            
            col1, col2 = st.columns(2)
            
            with col1:
                st.markdown("##### 📈 Income vs Expenses Over Time")
                monthly_summary = df_clean.groupby(['MonthName', 'Type'])['Amount'].apply(lambda x: abs(x).sum()).reset_index()
                fig = px.bar(monthly_summary, x='MonthName', y='Amount', color='Type', 
                           barmode='group', 
                           color_discrete_map={'Income': '#2ecc71', 'Expense': '#e74c3c'},
                           labels={'MonthName': 'Month', 'Amount': 'Amount (€)'})
                fig.update_layout(height=400, xaxis_tickangle=-45)
                st.plotly_chart(fig, use_container_width=True)
            
            with col2:
                st.markdown("##### 🥧 Total Expenses by Category")
                expense_data = df_clean[df_clean['Amount'] < 0].copy()
                expense_data['Amount'] = abs(expense_data['Amount'])
                category_summary = expense_data.groupby('Category')['Amount'].sum().reset_index()
                category_summary = category_summary.sort_values('Amount', ascending=False)
                
                fig = px.pie(category_summary, values='Amount', names='Category', hole=0.4)
                fig.update_layout(height=400)
                st.plotly_chart(fig, use_container_width=True)
            
            st.markdown("---")
            
            col1, col2 = st.columns(2)
            
            with col1:
                st.markdown("##### 💸 Top Spending Categories")
                expense_by_category = df_clean[df_clean['Amount'] < 0].copy()
                expense_by_category['Amount'] = abs(expense_by_category['Amount'])
                category_totals = expense_by_category.groupby('Category')['Amount'].sum().reset_index()
                category_totals = category_totals.sort_values('Amount', ascending=False).head(10)
                
                fig = px.bar(category_totals, x='Amount', y='Category', orientation='h',
                           color='Amount', color_continuous_scale='Reds',
                           labels={'Amount': 'Total Spent (€)'})
                fig.update_layout(height=400, showlegend=False)
                st.plotly_chart(fig, use_container_width=True)
            
            with col2:
                st.markdown("##### 💵 Income Sources")
                income_data = df_clean[df_clean['Amount'] > 0].copy()
                income_by_category = income_data.groupby('Category')['Amount'].sum().reset_index()
                income_by_category = income_by_category.sort_values('Amount', ascending=False)
                
                fig = px.bar(income_by_category, x='Amount', y='Category', orientation='h',
                           color='Amount', color_continuous_scale='Greens',
                           labels={'Amount': 'Total Income (€)'})
                fig.update_layout(height=400, showlegend=False)
                st.plotly_chart(fig, use_container_width=True)
        
        with tab3:
            st.subheader("All Transactions")
            
            col1, col2, col3, col4 = st.columns(4)
            
            with col1:
                transaction_type = st.multiselect("Type", ['Income', 'Expense'], default=['Income', 'Expense'])
            with col2:
                categories = df_clean['Category'].unique().tolist()
                selected_categories = st.multiselect("Category", categories, default=categories)
            with col3:
                months = df_clean['MonthName'].unique().tolist()
                selected_months = st.multiselect("Month", months, default=months)
            with col4:
                sort_by = st.selectbox("Sort by", ['Date', 'Amount', 'Category'])
            
            filtered_df = df_clean[
                (df_clean['Type'].isin(transaction_type)) & 
                (df_clean['Category'].isin(selected_categories)) &
                (df_clean['MonthName'].isin(selected_months))
            ].sort_values(by=sort_by, ascending=False)
            
            display_df = filtered_df[['Date', 'Description', 'Amount', 'Category', 'Type']].copy()
            display_df['Date'] = display_df['Date'].dt.strftime('%Y-%m-%d')
            display_df['Amount'] = display_df['Amount'].apply(lambda x: f"€{x:,.2f}")
            
            st.dataframe(display_df, use_container_width=True, height=500)
            
            st.write(f"**Showing {len(filtered_df)} transactions**")
            
            csv = filtered_df.to_csv(index=False).encode('utf-8')
            st.download_button(
                label="📥 Download Filtered Data",
                data=csv,
                file_name=f"transactions_{datetime.now().strftime('%Y%m%d')}.csv",
                mime="text/csv",
            )

        with tab4:
            st.subheader("🤖 AI Spending Advisor")
            st.markdown("Get a **spending structure** and actionable advice to use your money more wisely.")
            api_key = None
            try:
                api_key = st.secrets.get("OPENAI_API_KEY")
            except Exception:
                pass
            if not api_key:
                api_key = os.environ.get("OPENAI_API_KEY")
            if not api_key:
                st.warning("Set your OpenAI API key to use the AI assistant.")
                st.code("export OPENAI_API_KEY='your-key'", language="bash")
                st.markdown("Or add it in **Streamlit Cloud**: Settings → Secrets → `OPENAI_API_KEY`")
            else:
                if st.button("🔄 Analyze & get spending structure", type="primary"):
                    summary = build_spending_summary_for_ai(df_clean)
                    if not summary:
                        st.error("No data to analyze.")
                    else:
                        with st.spinner("AI is analyzing your transactions..."):
                            try:
                                from openai import OpenAI
                                client = OpenAI(api_key=api_key)
                                response = client.chat.completions.create(
                                    model="gpt-4o-mini",
                                    messages=[
                                        {"role": "system", "content": """You are a practical personal finance advisor. Based on transaction data, you give clear, actionable advice. Respond in the same language as the user's data (e.g. Dutch or English). Use these sections with markdown headers: 1) **Summary** (2–3 sentences on spending vs income). 2) **Suggested budget structure** (e.g. 50/30/20 or a custom split with % and euro amounts for Needs / Wants / Savings). 3) **Top areas to improve** (3–5 categories with concrete cuts or limits). 4) **Actionable tips** (5–7 short, specific steps). Keep tone supportive and realistic. Use bullet points and € amounts where relevant."""},
                                        {"role": "user", "content": f"Analyze this spending data and suggest a structure to spend more wisely:\n\n{summary}"}
                                    ],
                                    max_tokens=1500,
                                )
                                advice = response.choices[0].message.content
                                st.markdown("---")
                                st.markdown("### Your personalized advice")
                                st.markdown(advice)
                            except Exception as e:
                                st.error(f"AI request failed: {e}")
    else:
        st.error("Could not process the CSV file. Please check the format.")

else:
    st.info("👆 Upload your ING Bank CSV file to get started")
    
    with st.expander("ℹ️ How to use"):
        st.markdown("""
        ### Instructions:
        1. **Download** your transaction history from the ING mobile app
        2. **Upload** the CSV file using the uploader above
        3. **Explore** your financial data by month
        
        ### Features:
        - 📅 **Monthly View**: See detailed breakdown for each month
        - 📊 **Overview**: Get overall insights and trends
        - 📋 **All Transactions**: Filter and search through all your transactions
        - 🏷️ **Auto-categorization**: Transactions are automatically categorized
        - 💾 **Export**: Download your analyzed data
        """)

