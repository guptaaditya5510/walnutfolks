from flask import jsonify
from src.api_models.transaction_model import (
    validate_webhook_request
)
from src.services.transaction_service import (
    handle_webhook_transaction,
    get_transaction_status
)

class TransactionController:
    
    @staticmethod
    def receive_webhook():
        """Handle webhook POST request"""
        try:
            transaction_data = validate_webhook_request()
            result = handle_webhook_transaction(transaction_data)
            
            # Return 202 Accepted as per requirements
            return '', 202
            
        except ValueError as error:
            return jsonify({
                'success': False,
                'message': str(error)
            }), 400
        except Exception as error:
            return jsonify({
                'success': False,
                'message': f'Internal server error: {str(error)}'
            }), 500
    
    @staticmethod
    def get_transaction(transaction_id):
        """Get transaction status by ID"""
        try:
            transaction = get_transaction_status(transaction_id)
            
            if not transaction:
                return jsonify({
                    'success': False,
                    'message': 'Transaction not found'
                }), 404
            
            # Return as array as per API spec
            return jsonify([transaction]), 200
            
        except ValueError as error:
            return jsonify({
                'success': False,
                'message': str(error)
            }), 400
        except Exception as error:
            return jsonify({
                'success': False,
                'message': f'Internal server error: {str(error)}'
            }), 500
    
    @staticmethod
    def health_check():
        """Health check endpoint"""
        from datetime import datetime
        
        return jsonify({
            'status': 'HEALTHY',
            'current_time': datetime.utcnow().isoformat() + 'Z'
        }), 200

