from flask import request

def validate_webhook_request():
    """Validate webhook request body"""
    data = request.get_json()
    
    if not data:
        raise ValueError('Request body is required')
    
    required_fields = ['transaction_id', 'source_account', 'destination_account', 'amount', 'currency']
    
    for field in required_fields:
        if field not in data:
            raise ValueError(f'Missing required field: {field}')
    
    # Validate amount is a number
    try:
        float(data['amount'])
    except (ValueError, TypeError):
        raise ValueError('Amount must be a valid number')
    
    return data

def get_transaction_id_from_path():
    """Extract transaction_id from URL path"""
    transaction_id = request.view_args.get('transaction_id')
    if not transaction_id:
        raise ValueError('Transaction ID is required')
    return transaction_id


