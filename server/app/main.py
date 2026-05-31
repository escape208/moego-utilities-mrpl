from .classes.settings import settings
from .routers import manage_data, status_route, metrics_route, daily_summary_route
import datetime
import logging
from logging import handlers
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

DATE_TAG = datetime.datetime.now().strftime("%Y-%b-%d")
LOG_FILENAME = f'{settings.LOG_PATH}/MoeGoUtilities-{DATE_TAG}.log'

logger = logging.getLogger()

logger.setLevel(logging.DEBUG)

formatter = logging.Formatter(
    '%(asctime)s|[%(levelname)s]|%(thread)d|%(filename)s|%(funcName)s|LINE: %(lineno)d - %(message)s')

fileHandler = handlers.RotatingFileHandler(
    filename=LOG_FILENAME, maxBytes=10000000, backupCount=2)

fileHandler.setFormatter(formatter)

streamHandler = logging.StreamHandler()

streamHandler.setFormatter(formatter)

logger.addHandler(fileHandler)

logger.addHandler(streamHandler)

app = FastAPI()

# origins = ["*"]

origins = [
    "http://localhost",
    "https://localhost",
    "http://0.0.0.0:3000",
    "http://localhost:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(status_route.router)
app.include_router(manage_data.router)
app.include_router(metrics_route.router)
app.include_router(daily_summary_route.router)
