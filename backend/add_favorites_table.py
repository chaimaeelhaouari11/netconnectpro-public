from database import engine, Base
from models.favorite import Favorite
from models import user
from models import partner

def init():
    print("Creating favorites table...")
    Favorite.__table__.create(bind=engine, checkfirst=True)
    print("Done!")

if __name__ == '__main__':
    init()
