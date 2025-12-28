from datetime import datetime
from database.mongodb import get_database

def create_transaction(transaction_data):
    """Create a new transaction record"""
    db = get_database()
    collection = db.transactions
    
    transaction_doc = {
        'transaction_id': transaction_data['transaction_id'],
        'source_account': transaction_data['source_account'],
        'destination_account': transaction_data['destination_account'],
        'amount': transaction_data['amount'],
        'currency': transaction_data['currency'],
        'status': 'PROCESSING',
        'created_at': datetime.utcnow(),
        'processed_at': None
    }
    
    result = collection.insert_one(transaction_doc)
    return result.inserted_id

def get_transaction_by_id(transaction_id):
    """Get transaction by transaction_id"""
    db = get_database()
    collection = db.transactions
    
    transaction = collection.find_one({'transaction_id': transaction_id})
    
    if transaction:
        # Convert ObjectId to string and format dates
        transaction['_id'] = str(transaction['_id'])
        if transaction.get('created_at'):
            transaction['created_at'] = transaction['created_at'].isoformat() + 'Z'
        if transaction.get('processed_at'):
            transaction['processed_at'] = transaction['processed_at'].isoformat() + 'Z'
        else:
            transaction['processed_at'] = None
    
    return transaction

def transaction_exists(transaction_id):
    """Check if transaction already exists"""
    db = get_database()
    collection = db.transactions
    
    return collection.find_one({'transaction_id': transaction_id}) is not None

def update_transaction_status(transaction_id, status):
    """Update transaction status"""
    db = get_database()
    collection = db.transactions
    
    update_data = {
        'status': status,
        'processed_at': datetime.utcnow() if status == 'PROCESSED' else None
    }
    
    result = collection.update_one(
        {'transaction_id': transaction_id},
        {'$set': update_data}
    )
    
    return result.modified_count > 0


