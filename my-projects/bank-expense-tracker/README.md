# Bank Transaction Analyzer

A beautiful web application to analyze your bank transactions from CSV files. Get insights into your income and expenses with interactive visualizations and automatic categorization.

## Features

- Upload CSV files from your mobile bank app
- Automatic transaction categorization
- Interactive dashboards with income and expense breakdown
- Monthly trend analysis
- Category-wise spending insights
- Export analyzed data
- Clean and modern UI

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

## Usage

1. Run the application:
```bash
streamlit run app.py
```

2. Open your browser (it should open automatically) and navigate to `http://localhost:8501`

3. Upload your bank CSV file

4. Select the appropriate columns for Date, Description, and Amount

5. Click "Analyze Transactions" to see your financial insights

## CSV Format

Your CSV file should contain at least three columns:
- **Date**: Transaction date
- **Description**: Transaction description or merchant name
- **Amount**: Transaction amount (positive for income, negative for expenses)

## Categories

Transactions are automatically categorized into:
- Groceries
- Dining
- Transportation
- Shopping
- Entertainment
- Utilities
- Healthcare
- Income
- Transfer
- Bills
- Housing
- Education
- Fitness
- Other

## Customization

You can customize the categorization rules by editing the `utils.py` file and adding your own keywords to the categories dictionary.

