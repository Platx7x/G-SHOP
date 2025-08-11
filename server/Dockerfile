# เบสอิมเมจ Node LTS
FROM node:20-alpine
WORKDIR /app

# ติดตั้ง dependencies
COPY package.json package-lock.json* ./
RUN npm ci || npm i --production

# คัดลอกซอร์สโค้ด
COPY src ./src
COPY .env.example ./
COPY schema.sql ./

# พอร์ต
EXPOSE 8080
CMD ["npm", "start"]