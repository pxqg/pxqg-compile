FROM node:18

WORKDIR /app

ENV ENV=myDB
ENV SESSIONS_DIR=assets

COPY package*.json ./

RUN npm install

COPY . .

CMD ["npm", "start"]
