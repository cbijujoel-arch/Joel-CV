@echo off
setlocal
cd /d "%~dp0"

set "PYTHON_EXE=%~dp0..\.venv\Scripts\python.exe"

if not exist "%PYTHON_EXE%" goto create_venv
"%PYTHON_EXE%" -c "import sys" >nul 2>&1
if errorlevel 1 goto create_venv
goto install_dependencies

:create_venv
echo Creating or repairing the Python virtual environment...
python -m venv "%~dp0..\.venv"
if errorlevel 1 (
	echo Failed to create the virtual environment.
	pause
	exit /b 1
)

:install_dependencies
"%PYTHON_EXE%" -c "import flask, pdfplumber, reportlab, dotenv" >nul 2>&1
if errorlevel 1 (
	echo Installing backend dependencies...
	"%PYTHON_EXE%" -m pip install -r backend\requirements.txt
	if errorlevel 1 (
		echo Failed to install backend dependencies.
		pause
		exit /b 1
	)
)

start "Joel CV Backend" "%PYTHON_EXE%" backend\app.py

timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:5000

endlocal
