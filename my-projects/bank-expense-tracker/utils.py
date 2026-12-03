import pandas as pd
import re
from datetime import datetime
import io

def parse_ing_csv(uploaded_file):
    try:
        df = pd.read_csv(uploaded_file, sep=None, quotechar='"', encoding='utf-8', engine='python')
        
        df.columns = df.columns.str.strip('"')
        
        date_col = 'Datum'
        desc_col = 'Naam / Omschrijving'
        amount_col = 'Bedrag (EUR)'
        type_col = 'Af Bij'
        
        df_clean = df[[date_col, desc_col, amount_col, type_col]].copy()
        df_clean.columns = ['Date', 'Description', 'Amount', 'Type']
        
        df_clean = df_clean.dropna(subset=['Amount', 'Description'])
        
        df_clean['Amount'] = df_clean['Amount'].astype(str).str.replace(',', '.').str.strip()
        df_clean['Amount'] = pd.to_numeric(df_clean['Amount'], errors='coerce')
        
        df_clean.loc[df_clean['Type'] == 'Af', 'Amount'] = -abs(df_clean.loc[df_clean['Type'] == 'Af', 'Amount'])
        df_clean.loc[df_clean['Type'] == 'Bij', 'Amount'] = abs(df_clean.loc[df_clean['Type'] == 'Bij', 'Amount'])
        
        df_clean = df_clean.drop('Type', axis=1)
        
        df_clean['Description'] = df_clean['Description'].astype(str).str.strip()
        
        df_clean['Date'] = pd.to_datetime(df_clean['Date'], format='%Y%m%d', errors='coerce')
        
        df_clean = df_clean.dropna(subset=['Date', 'Amount'])
        
        df_clean = df_clean.sort_values('Date', ascending=False).reset_index(drop=True)
        
        return df_clean
    except Exception as e:
        print(f"Error parsing ING CSV: {e}")
        return None

def categorize_transaction(description):
    description_lower = description.lower()
    
    categories = {
        'Groceries': ['albert heijn', 'jumbo', 'lidl', 'aldi', 'plus supermarkt', 'dirk', 'coop',
                      'grocery', 'supermarket', 'walmart', 'target', 'costco', 'market', 'spar',
                      'vomar', 'poiesz', 'picnic', 'ekoplaza'],
        'Dining': ['restaurant', 'cafe', 'coffee', 'starbucks', 'mcdonald', 'burger', 'pizza', 
                   'kfc', 'subway', 'dominos', 'dining', 'eetcafe', 'bakker', 'bakery',
                   'bar', 'pub', 'bistro', 'brasserie', 'lunch', 'dinner', 'breakfast',
                   'figaro', 'de burger', 'noodle', 'sushi', 'wok', 'ballon', 'denf'],
        'Transportation': ['ns groep', 'ov-chipkaart', 'arriva', 'connexxion', 'qbuzz', 'parking',
                          'gas', 'fuel', 'uber', 'lyft', 'taxi', 'transit', 'metro', 
                          'train', 'bus', 'shell', 'bp', 'esso', 'total', 'tankstation',
                          'bck*ns', 'toilet'],
        'Shopping': ['amazon', 'bol.com', 'coolblue', 'wehkamp', 'hema', 'action', 'kruidvat',
                     'shop', 'store', 'mall', 'retail', 'clothing', 'fashion', 'mediamarkt',
                     'nike', 'adidas', 'zara', 'h&m', 'primark', 'zalando'],
        'Entertainment': ['movie', 'cinema', 'netflix', 'spotify', 'youtube', 'disney', 'gaming', 
                         'steam', 'playstation', 'xbox', 'bioscoop', 'pathe', 'vue',
                         'smartendr', 'virtual bartender', 'multisafepay'],
        'Utilities': ['ziggo', 'kpn', 'odido', 'vodafone', 't-mobile', 'energy', 'energie',
                      'electric', 'water', 'gas bill', 'internet', 'phone', 'cable', 'utility',
                      'eneco', 'essent', 'nuon', 'greenchoice'],
        'Healthcare': ['apotheek', 'pharmacy', 'doctor', 'hospital', 'medical', 'health', 'dental', 
                       'tandarts', 'huisarts', 'clinic', 'insurance', 'zorgverzekering'],
        'Income': ['duo', 'studiefinanciering', 'studyfinanciering', 'study financing', 'nodots', 'duo voorschot',
                   'duo betaling', 'taxrefund', 'toeslag', 'uitkering', 'salaris', 'salaris betaling', 'loon',
                   'pension', 'pensioen', 'overheid', 'rente'],
        'Savings': ['spaarrekening', 'savings', 'oranje spaarrekening', 'afronding'],
        'Transfer': ['revolut', 'wise', 'transfer', 'withdrawal', 'atm', 'cash', 'geldautomaat',
                    'ideal', 'overschrijving', 'notprovided'],
        'Bills': ['bill', 'payment', 'subscription', 'membership', 'fee', 'charge', 'abonnement'],
        'Housing': ['rent', 'mortgage', 'landlord', 'property', 'home', 'huur', 'hypotheek'],
        'Education': ['school', 'university', 'college', 'tuition', 'education', 'universiteit',
                     'book store', 'course', 'studie'],
        'Fitness': ['gym', 'fitness', 'yoga', 'sport', 'basic fit', 'sportschool'],
    }
    
    for category, keywords in categories.items():
        for keyword in keywords:
            if keyword in description_lower:
                return category
    
    return 'Other'


def build_spending_summary_for_ai(df):
    if df is None or len(df) == 0:
        return None
    df = df.copy()
    df['Month'] = pd.to_datetime(df['Date']).dt.to_period('M')
    total_income = df[df['Amount'] > 0]['Amount'].sum()
    total_expenses = abs(df[df['Amount'] < 0]['Amount'].sum())
    net = total_income - total_expenses
    n_months = max(1, df['Month'].nunique())
    avg_monthly_expense = total_expenses / n_months
    avg_monthly_income = total_income / n_months
    date_min = df['Date'].min().strftime('%Y-%m')
    date_max = df['Date'].max().strftime('%Y-%m')
    expenses = df[df['Amount'] < 0].copy()
    expenses['Amount'] = abs(expenses['Amount'])
    by_cat = expenses.groupby('Category')['Amount'].sum().sort_values(ascending=False)
    expense_lines = "\n".join([f"  - {c}: €{a:,.2f} ({100*a/total_expenses:.1f}%)" for c, a in by_cat.head(15).items()])
    income_cat = df[df['Amount'] > 0].groupby('Category')['Amount'].sum().sort_values(ascending=False)
    income_lines = "\n".join([f"  - {c}: €{a:,.2f}" for c, a in income_cat.head(10).items()])
    return f"""Period: {date_min} to {date_max} ({n_months} months)
Total income: €{total_income:,.2f}
Total expenses: €{total_expenses:,.2f}
Net balance: €{net:,.2f}
Average monthly income: €{avg_monthly_income:,.2f}
Average monthly expense: €{avg_monthly_expense:,.2f}

Expenses by category:
{expense_lines}

Income by category:
{income_lines}
"""
