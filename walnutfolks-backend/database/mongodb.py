from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
import os
from dotenv import load_dotenv

load_dotenv()

client = None
db = None

def get_mongodb_connection():
    """Initialize MongoDB connection"""
    global client, db
    try:
        connection_url = os.getenv('MONGODB_CONNECTION_URL')
        if not connection_url:
            raise ValueError('MONGODB_CONNECTION_URL environment variable is required')
        
        print('Connecting to MongoDB...')
        
        # For MongoDB Atlas, we need to handle SSL certificates
        # On macOS, sometimes certificates aren't available, so we allow invalid certs for development
        import ssl
        ssl_context = ssl.create_default_context()
        ssl_context.check_hostname = False
        ssl_context.verify_mode = ssl.CERT_NONE
        
        # Add connection timeout (5 seconds) and SSL context
        client = MongoClient(
            connection_url,
            serverSelectionTimeoutMS=5000,
            tlsAllowInvalidCertificates=True
        )
        
        # Extract database name from URL or use default
        if '/' in connection_url:
            db_name = connection_url.split('/')[-1].split('?')[0]
            if db_name:
                print(f'Database name: {db_name}')
            else:
                db_name = 'walnutfolks'
        else:
            db_name = 'walnutfolks'
        
        db = client[db_name]
        
        # Test connection with timeout
        client.admin.command('ping')
        print('MongoDB connected successfully!')
        
        return db
    except Exception as error:
        print(f'❌ MongoDB connection failed: {error}')
        print('💡 Make sure MongoDB is running. For local: brew services start mongodb-community')
        print('💡 Or update MONGODB_CONNECTION_URL in .env file to point to your MongoDB instance')
        raise error

def get_database():
    """Get database instance"""
    global db
    if db is None:
        db = get_mongodb_connection()
    return db

