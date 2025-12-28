import time
import threading
from src.mongo_models.transaction_mongo_model import (
    create_transaction,
    get_transaction_by_id,
    transaction_exists,
    update_transaction_status
)

def process_transaction_background(transaction_data):
    """Process transaction in background with 30-second delay"""
    def process():
        try:
            # Wait 30 seconds (simulating external API calls)
            time.sleep(30)
            
            # Update transaction status to PROCESSED
            update_transaction_status(
                transaction_data['transaction_id'],
                'PROCESSED'
            )
            print(f"✅ Transaction {transaction_data['transaction_id']} processed successfully")
        except Exception as error:
            print(f"❌ Error processing transaction {transaction_data['transaction_id']}: {error}")
            # Update status to failed or keep as processing based on requirements
            update_transaction_status(
                transaction_data['transaction_id'],
                'PROCESSING'  # Keep as processing on error, or you could add 'FAILED' status
            )
    
    # Start background thread
    thread = threading.Thread(target=process)
    thread.daemon = True
    thread.start()

def handle_webhook_transaction(transaction_data):
    """Handle incoming webhook transaction"""
    transaction_id = transaction_data['transaction_id']
    
    # Check for idempotency - if transaction already exists, skip processing
    if transaction_exists(transaction_id):
        print(f"⚠️ Transaction {transaction_id} already exists, skipping duplicate")
        return {
            'success': True,
            'message': 'Transaction already exists',
            'transaction_id': transaction_id
        }
    
    # Create transaction record with PROCESSING status
    create_transaction(transaction_data)
    
    # Start background processing
    process_transaction_background(transaction_data)
    
    return {
        'success': True,
        'message': 'Transaction accepted for processing',
        'transaction_id': transaction_id
    }

def get_transaction_status(transaction_id):
    """Get transaction status by ID"""
    transaction = get_transaction_by_id(transaction_id)
    
    if not transaction:
        return None
    
    # Format response according to API spec
    return {
        'transaction_id': transaction['transaction_id'],
        'source_account': transaction['source_account'],
        'destination_account': transaction['destination_account'],
        'amount': transaction['amount'],
        'currency': transaction['currency'],
        'status': transaction['status'],
        'created_at': transaction['created_at'],
        'processed_at': transaction['processed_at']
    }


