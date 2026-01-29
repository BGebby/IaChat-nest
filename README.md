AI Shopping Assistant Chatbot
An intelligent API built with NestJS, OpenAI, and Docker that helps users search for products and convert currencies using natural language.
Quick Start (First Time Setup)
If you are running this project for the first time or on a new machine, follow these steps:
1. Prerequisites
Docker and Docker Compose installed.
An OpenAI API Key.
2. Environment Configuration
Create a .env file in the root directory:
Bash
touch .env
Open the .env file and add your OpenAI key:
Fragmento de código
OPENAI_API_KEY=your_actual_key_here
3. Launch with Docker
To ensure the Swagger documentation and all dependencies are correctly compiled, you must use the --build flag on your first run:
Bash
docker-compose --profile dev up --build
 
📖 API Documentation
Once the containers are running, you can access the interactive Swagger UI to test the endpoints:
🔗 URL: http://localhost:3000/docs
From here, you can:
Send messages to the AI Chat.
Test the product search tool.
Test the currency conversion tool.
 
🛠 Useful Commands
Action	Command
Start the app (normal)	docker-compose --profile dev up -d
Rebuild after DTO changes	docker-compose --profile dev up --build
Stop everything	docker-compose --profile dev down
View logs	docker logs -f chatbot-dev
 
📂 Project Structure
src/chat: Main AI logic and conversation flow.
src/tools: Specialized services for products and currency.
src/dto: Data Transfer Objects decorated with Swagger metadata for automatic documentation.

