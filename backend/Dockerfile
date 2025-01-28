FROM node:18

WORKDIR /app

ENV ENV=myDB
ENV SESSIONS_DIR=assets

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 8080 9000

CMD ["npm", "start"]
