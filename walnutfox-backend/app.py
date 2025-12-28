import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from database.mongodb import get_mongodb_connection
from src.routes.transaction_routes import router as transaction_router
from src.controllers.transaction_controller import TransactionController

load_dotenv()

app = Flask(__name__)
CORS(app, origins='*')

# Request logging middleware
@app.before_request
def log_request():
    from flask import request
    print(f"📨 {request.method} {request.path}", {
        'body': request.get_json() if request.is_json else None,
        'query': dict(request.args)
    })

# Register routes
app.register_blueprint(transaction_router)

# Health check route at root
app.add_url_rule(
    '/',
    'health_check',
    TransactionController.health_check,
    methods=['GET']
)

def start_application():
    """Main application startup function"""
    try:
        # Initialize MongoDB connection
        get_mongodb_connection()
        
        port = int(os.getenv('PORT', 5000))
        app.run(host='0.0.0.0', port=port, debug=False)
        
    except Exception as error:
        print(f'❌ Failed to start application: {error}')
        raise error

if __name__ == '__main__':
    start_application()

