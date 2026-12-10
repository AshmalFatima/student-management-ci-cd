
import os
import uuid
import pytest
import socket

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


@pytest.fixture
def browser():
    options = webdriver.ChromeOptions()
    options.binary_location = "/usr/bin/chromium"
    options.add_argument("--headless")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--no-proxy-server")
    options.add_argument("--disable-features=HttpsUpgrades")
    service = Service("/usr/bin/chromedriver")
    driver = webdriver.Chrome(service=service, options=options)

    app_ip = socket.gethostbyname("app")
    driver.get(f"http://{app_ip}:3000")

    yield driver

    driver.quit()


def add_student(driver, name):
    email = f"{uuid.uuid4().hex[:10]}@example.com"

    driver.find_element(By.ID, "name").send_keys(name)
    driver.find_element(By.ID, "email").send_keys(email)
    driver.find_element(By.ID, "department").send_keys(
        "Software Engineering"
    )
    driver.find_element(
        By.CSS_SELECTOR, "#studentForm button[type='submit']"
    ).click()

    WebDriverWait(driver, 10).until(
        EC.text_to_be_present_in_element(
            (By.ID, "studentList"), name
        )
    )


def test_add_and_display_student(browser):
    name = "Selenium Student"
    add_student(browser, name)

    assert name in browser.find_element(
        By.ID, "studentList"
    ).text


def test_search_student(browser):
    name = "Search Test Student"
    add_student(browser, name)

    search = browser.find_element(By.ID, "search")
    search.send_keys(name)

    WebDriverWait(browser, 10).until(
        EC.text_to_be_present_in_element(
            (By.ID, "studentList"), name
        )
    )

    assert name in browser.find_element(
        By.ID, "studentList"
    ).text
