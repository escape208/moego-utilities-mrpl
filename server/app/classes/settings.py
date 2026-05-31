import configparser
import os
from dotenv import load_dotenv

config = configparser.ConfigParser()

CURRENT_WORKING_DIRECTORY = os.getcwd()

SENSITIVE_CONFIG_PATH = os.path.join(CURRENT_WORKING_DIRECTORY, '.env')


def load_config(path: str):
    print(f'Attempting to read config file from "{path}"')

    if os.path.exists(path) == False:
        print(
            f'Config file not found at "{path}". Existing environment variables will be used.')
    else:
        load_dotenv(path)
        print('Config file read successfully!')


class Settings():
    load_config(SENSITIVE_CONFIG_PATH)

    # Set in docker image during build.
    LOG_PATH = os.environ["LOG_FOLDER"]
    EMPLOYEE_LIST = os.environ["EMPLOYEE_LIST"].split(
        ",") if os.environ.get("EMPLOYEE_LIST") else []


settings = Settings()
