from database import engine, Base
from models import partner

def create_tables():
    print("Dropping and creating database tables for new schema...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

if __name__ == "__main__":
    create_tables()
