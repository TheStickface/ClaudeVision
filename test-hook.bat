@echo off
echo Sending test hook events to ClaudeVision...
echo.

:: Test 1: PreToolUse - Read
echo [1/3] Simulating Read tool...
powershell -Command "Invoke-WebRequest -Uri 'http://127.0.0.1:27182/hook/pre' -Method POST -ContentType 'application/json' -Body '{\"tool_name\":\"Read\",\"tool_input\":{\"file_path\":\"C:/Dev/ClaudeVision/claudevision/package.json\"},\"cwd\":\"C:/Dev/ClaudeVision/claudevision\"}' -UseBasicParsing | Select-Object -ExpandProperty Content"

:: Test 2: PostToolUse - Read response
echo [2/3] Simulating Read response...
powershell -Command "Invoke-WebRequest -Uri 'http://127.0.0.1:27182/hook/post' -Method POST -ContentType 'application/json' -Body '{\"tool_name\":\"Read\",\"tool_input\":{\"file_path\":\"C:/Dev/ClaudeVision/claudevision/package.json\"},\"tool_response\":\"file content here...\",\"cwd\":\"C:/Dev/ClaudeVision/claudevision\"}' -UseBasicParsing | Select-Object -ExpandProperty Content"

:: Test 3: Bash command
echo [3/3] Simulating Bash tool...
powershell -Command "Invoke-WebRequest -Uri 'http://127.0.0.1:27182/hook/pre' -Method POST -ContentType 'application/json' -Body '{\"tool_name\":\"Bash\",\"tool_input\":{\"command\":\"npm test\",\"description\":\"Run tests\"},\"cwd\":\"C:/Dev/ClaudeVision/claudevision\"}' -UseBasicParsing | Select-Object -ExpandProperty Content"

echo.
echo Done! Check the ClaudeVision window for results.
pause
