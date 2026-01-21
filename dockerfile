FROM node:20-alpine

WORKDIR /app
RUN apk add --no-cache python3
# Chỉ copy file package và prisma trước để tận dụng cache của Docker
COPY package*.json ./
COPY prisma ./prisma/

# Cài đặt dependencies và TỰ ĐỘNG tạo Prisma Client ngay lúc build
RUN npm install
RUN npx prisma generate

# Sau đó mới copy toàn bộ mã nguồn
COPY . .

# Expose cổng 3000 (khớp với app.listen(3000) trong main.ts)
EXPOSE 3000

# Sử dụng lệnh CMD mặc định (có thể bị ghi đè bởi docker-compose.yml)
CMD ["npm", "run", "start:dev"]