## Development

1. Clone the repository
   
   ```bash
   git clone git@github.com:pxqg/pxqg-compile.git
   ```

2. Install the dependencies in the root directory

   ```bash
   npm install
   ```

3. Start the frontend

   ```bash
   cd frontend
   npm start
   ```

4. Start the backend

   ```bash
   cd backend
   npm start
   ```

5. Database setup
    1. Download MySQL from the official website: https://dev.mysql.com/downloads/installer/. Keep all default settings
    2. Login to MySQL database using the command line:
     ```bash
     mysql -u root -p
     ```
    3. Enter password when prompted
    4. Create and initialize database:
    ```bash
    CREATE DATABASE myDB;
    USE myDB;
    source C:/path/to/backend/init.sql;
    ```

6. Update environment variable
     SQL_PASSWORD="your_mySQL_password"

## ECS Deployment

### Create VPC
1. Navigate to `VPC`
2. Click `Your VPCs` in the left sidebar
3. Click `Create VPC`
4. In VPC settings, `name tag` - "pxqg-alb-vpc"
5. Map to "10.0.0.0/17" for `IPv4 CIDR block`
6. Click `Create VPC`

### Create Security Group
1. Navigate to `EC2`
2. Click on `Security Groups` in the left sidebar
3. Click on `Create security group`
4. `Security group name` - "pxqg_alb_sg"
5. Provide description 
6. Ensure the "pxqg-alb-vpc" is selected
7. Create these `Inbound rules`:
    1) `Type` - "Custom TCP"; `Port range` - 9001; `Source` - "Anywhere-IPv4"
    2) `Type` - "Custom TCP"; `Port range` - 9000; `Source` - "Anywhere-IPv4"
    3) `Type` - "HTTPS"; `Port range` - 443; `Source` - "Anywhere-IPv4"
    4) `Type` - "Custom TCP"; `Port range` - 8443; `Source` - "Anywhere-IPv4"
    5) `Type` - "MySQL/Aurora"; `Port range` - 3306; `Source` - "Anywhere-IPv4"
    6) `Type` - "Custom TCP"; `Port range` - 80; `Source` - "Anywhere-IPv4"
    7) `Type` - "HTTP"; `Port range` - 8080; `Source` - "Anywhere-IPv4"

### Create a Subnet group
1. Navigate to `RDS`
2. Click `Subnet groups`
3. Click `Create DB subnet group`
4. In Subnet group details, `Name` - "pxqg-alb-subnet-group"; `Description` - "pxqg alb subnet group"; `VPC` - "pxqg-alb-vpc"
5. Select "us-east-2a" and "us-east-2b" for `Availability Zones`
6. Select "pxqg-alb-subnet-public1-us-east-2a" and "pxqg-alb-subnet-public2-us-east-2b" for `Subnets`
7. Click `Create`

### Create a RDS
1. Navigate to `RDS`
2. Select `Databases` in the left sidebar
3. Click `Create database`
4. In Engine options, select `MySQL`
5. In Templates, select `Free tier`
6. In Settings, name the DB `pxqg-alb-db`
7. In Credential Settings, `Master username` - "root"; `Credentials management` - "Self managed"; `Master password` - "your_MySQL_password"
8. In Connectivity, select `pxqg-alb-vpc` and `pxqg-alb-subnet-group`, select "us-east-2a" for `Availability Zone`, select "Yes" for `public access`, select "pxqg_alb_sg" for `Existing VPC security groups`
9. Keep all other settings default
10. Click "Create database"

### Setup RDS database
1. Login to MySQL database using the command line:
    ```bash
    mysql -h your_RDS_endpoint -u root -p
     ```
2. Enter RDS password when prompted
3. Create and initialize database:
   ```bash
   CREATE DATABASE myDB;
   USE myDB;
   source C:/path/to/backend/init.sql;
   ```

### Domain Name
The "pxqg.net" domain name should be available in Route 53. If not, see KurtXiaoZ's "pxqg-deployment" README.md file for steps

### HTTPS Setup 
1. Navigate to `Certificate Manager`
2. Click on `Request`
3. Click `Next` ensuring "Request a public certificate" is selected
4. Enter "*.pxqg.net" for the domain name
5. Click "Add another name to this certificate" and enter "pxqg.net"
6. Click `Request`

### Create Target Groups
1. Navigate to `EC2`
2. Click `Target Groups` in the left sidebar
3. Click `Create target group`
4. In Basic Configuration, select `IP address`
5. Create 4 target groups with configurations:
    1) `Target group name` - "pxqg-frontend-tg-alb"; `Protocol and Port` - HTTP 80; `VPC` - "pxqg-alb-vpc"; `Health check path` - "/healthcheck"; `Next` -> `Create target group`
    2) `Target group name` - "pxqg-backend-tg-alb"; `Protocol and Port` - HTTP 8080; `VPC` - "pxqg-alb-vpc"; `Health check path` - "/healthcheck"; `Next` -> `Create target group`
    3) `Target group name` - "pxqg-peerjs-tg-alb"; `Protocol and Port` - HTTP 9001; `VPC` - "pxqg-alb-vpc"; `Health check path` - "/healthcheck"; `Next` -> `Create target group`
    4) `Target group name` - "pxqg-socket-tg-alb"; `Protocol and Port` - HTTP 9000; `VPC` - "pxqg-alb-vpc"; `Health check path` - "/healthcheck"; `Next` -> `Create target group`

### Create Load Balancer 
1. Navigate to `EC2`
2. Click `Load Balancers` in the left sidebar
3. Click `Create load balancer`
4. Select `Application Load Balancer`
5. Enter "pxqg-alb" for `Load balancer name`
6. Select "pxqg-alb-vpc" for `VPC`
7. Select the public "us-east-2a" and "us-east-2b" subnets for `Availability Zones and subnets`
8. Select "pxqg_alb_sg" for `Security groups`
9. For `Listeners and routing`, map protocols and ports with our target groups:
    1) HTTPS:9001 -> "pxqg-peerjs-tg-alb"
    2) HTTPS:9000 -> "pxqg-socket-tg-alb"
    3) HTTPS:443 -> "pxqg-frontend-tg-alb"
    4) HTTPS:8443 -> "pxqg-backend-tg-alb"
    5) HTTP:80 -> "Redirect to URL" -> "HTTPS://#{host}:443/#{path}?#{query}"
10. Select "*.pxqg.net" for `Certificate (from ACM)`
11. Click `Create load balancer`

### Add load balancer to hosted zone
1. Navigate to `Route 53`
2. Click `Hosted zones` in the left sidebar
3. Select the hosted zone for the pxqg domain
4. Click `Create record`
5. Create three records:
    1) Record name - "www"; Check Alias -> endpoint - "Alias to Application and Classic Load Balancer" -> Choose Region - US East (Ohio) -> Choose "pxqg-alb"
    2) Record name - "api"; Check Alias -> endpoint - "Alias to Application and Classic Load Balancer" -> Choose Region - US East (Ohio) -> Choose "pxqg-alb"
    3) Record name - ""; Check Alias -> endpoint - "Alias to Application and Classic Load Balancer" -> Choose Region - US East (Ohio) -> Choose 
    "pxqg-alb"

### Create ECR repositories
1. Navigate to `ECR`
2. Click `Create Repository`
3. In General Settings, name the repository "pxqg-frontend"
4. Click `Create`
5. Repeat steps 3-4 with another repository named "pxqg-backend"

### Create ECS cluster
1. Navigate to `ECS`
2. Click `Create Cluster`
3. In Cluster Configuration, name the cluster `pxqg-cluster`
4. Click `Create`

### Create Task Definitions
1. Navigate to `Task definitions`
2. Click `Create new task definition`
3. Create two task definitions:
    1) Frontend task
        - `Task definition family` - "pxqg-frontend-task"
        - `Container: Name` - "frontend"; `Image URI` - "pxqg_frontend_URI" (from ECR)
        - Click "Create"
    2) Backend Task
        - `Task definition family` - "pxqg-backend-task"
        - `Container: Name` - "backend"; `Image URI` - "pxqg_backend_URI" (from ECR);
        - Port mappings:
            1) Container port - 8080; Protocol - TCP; App protocol - HTTP
            2) Container port - 9000; Protocol - TCP; App protocol - HTTP
            3) Container port - 9001; Protocol - TCP; App protocol - HTTP
        - Environment variables :
            1) Key - "ENV"; Value - "myDB"
            2) Key - "SESSIONS_DIR"; Value - "assets"
            3) Key - "SQL_HOST"; Value - "your_pxqg_db_endpoint"
            4) Key - "SQL_PASSWORD"; Value - "your_RDS_password"
            5) Key - "SQL_PORT"; Value - "3306"
            6) Key - "SQL_USER"; Value - "root"
            7) Key - "PORT"; Value - "8080"
            8) Key - "SOCKET_PORT"; Value - "9000"
    3) Click "Create"

### Create ECS Services
1. Navigate to `ECS`
2. Click on `pxqg-cluster`
3. In the Services tab, click "Create"
4. Create two services:
    1. Frontend Service
        - In `Service Details`, `Family` - "pxqg-frontend-task"; `Service name` - "pxqg-frontend-alb-service"
        - In `Environment`, set `Base` to 1
        - In Networking, select "pxqg-alb-vpc" for `VPC` and select the public "us-east-2a" and "us-east-2b" `Subnets`; Select "pxqg_alb_sg" for the `Security group name`
        - In `Load balancing`, select "Application Load Balancer"; for `Application Load Balancer`, select "pxqg-alb"; In `Listener`, select "Use an existing listener" and choose "HTTPS:443"; for `Target Group` and `Target group name`, select "use an existing target group" and "pxqg-frontend-tg-alb"
        - Click "Create"
    2. Backend Service
        - In `Service details`, `Family` - "pxqg-backend-task"; `Service name` - "pxqg-backend-alb-service"
        - In `Environment`, set Base to 1
        - In Networking, select "pxqg-alb-vpc" for `VPC` and select the public "us-east-2a" and "us-east-2b" `Subnets`; Select "pxqg_alb_sg" for the `Security group name`
        - In `Load balancing`, select "Application Load Balancer"; for `Application Load Balancer`, select "pxqg-alb"; In `Listener`, select "Use an existing listener" and choose "HTTPS:8443"; for `Target Group` and `Target group name`, select "use an existing target group" and "pxqg-backend-tg-alb"
        - Click "Create"
    - Note: It is okay if these fail. This just means we haven't pushed our container images to ECS yet

### Register Target Groups
1. Navigate to `EC2`
2. Click `Target Groups` in the left sidebar
3. Copy the ARNs for "pxqg-backend-tg-alb", "pxqg-peerjs-tg-alb", and "pxqg-socket-tg-alb" and save them in a local file
4. Navigate to `CloudShell`
5. Steps 6 and 7 are to verify that the CloudShell commands work correctly and to confirm your configurations
6. Run the command: 
    ```bash
    aws ecs list-services --cluster pxqg-cluster --region us-east-2
    ```
    You should see the "pxqg-backend-alb-service" and "pxqg-frontend-alb-service":
    ```json
    {
        "serviceArns": [
            "arn:aws:ecs:us-east-2:730335673646:service/pxqg-cluster/pxqg-backend-alb-service",
            "arn:aws:ecs:us-east-2:730335673646:service/pxqg-cluster/pxqg-frontend-alb-service"
        ]
    }
    ```
7. Run the following command to inspect the backend service configuration:
    ```bash
    aws ecs describe-services --cluster pxqg-cluster --services pxqg-backend-service --region us-east-2
    ```
8. Run the command below, replacing each of _..._ARN with the corresponding ARN you saved earlier
    ```bash
    aws ecs update-service \
    --cluster pxqg-cluster \
    --service pxqg-backend-alb-service \
    --load-balancers \
    "targetGroupArn=your_pxqg-backend-tg_ARN,containerName=backend,containerPort=8080" \
    "targetGroupArn=your_pxqg-peerjs_ARN,containerName=backend,containerPort=9001" \
    "targetGroupArn=your_pxqg-socket_ARN,containerName=backend,containerPort=9000" \
    --region us-east-2
    ```
9. Upon success, you should see a loadBalancers section in the output similar to:
    ```json
    "loadBalancers": [
        {
            "targetGroupArn": "arn:aws:elasticloadbalancing:us-east-2:730335673646:targetgroup/pxqg-backend-tg/9ee51195a5cc616c",
            "containerName": "backend",
            "containerPort": 8080
        },
        {
            "targetGroupArn": "arn:aws:elasticloadbalancing:us-east-2:730335673646:targetgroup/pxqg-peerjs/02c59875562388f3",
            "containerName": "backend",
            "containerPort": 9001
        },
        {
            "targetGroupArn": "arn:aws:elasticloadbalancing:us-east-2:730335673646:targetgroup/pxqg-socket/b714cff985666aa0",
            "containerName": "backend",
            "containerPort": 9000
        }
    ],
    ```
    
### Create and Setup S3 Bucket
1. Navigate to `S3`
2. Click `Create bucket`
3. In General configuration, set `Bucket name` - `"pxqg-bucket"`
4. Click `Create bucket`
5. Navigate to `IAM`
6. Click on `Policies` in the left sidebar
7. Click `Create policy`
8. Select "JSON" and paste:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::pxqg-bucket/*"
    }
  ]
}
```
9. Click `Next`
10. Enter "S3ECSTaskPolicy" for `Policy name`
11. Click `Create policy`
12. Click on `Roles` in the left sidebar
13. Click `Create role`
14. Ensure `AWS service` is selected; In `Use case`, select "Elastic Container Service" and then click "Elastic Container Service Task"
15. In Permissions policy, look for and select the policy we created "S3ECSTaskPolicy"
16. Click `Next`
17. Enter "S3ECSRole" for `Role name`
18. Navigate to `ECS`
19. Select "Task definitions" in the left sidebar
20. Click "Create new revision"
21. Add "S3ECSRole" for `Task role` in `Infrastructure requirements`
22. Click `Create`
23. Navigate to `S3`
24. Click `"pxqg-bucket"`
25. Click `Permissions`
26. Scroll down to CORS and add the following:
```bash
[
    {
        "AllowedHeaders": [
            "*"
        ],
        "AllowedMethods": [
            "PUT",
            "GET",
            "POST",
            "HEAD"
        ],
        "AllowedOrigins": [
            "http://localhost:3000",
            "https://www.pxqg.net"
        ],
        "ExposeHeaders": [
            "ETag",
            "x-amz-version-id"
        ],
        "MaxAgeSeconds": 3000
    }
]
```

### Edit Environment Variables in the Application
1. Navigate to `./frontend/.env`
    1) Set REACT_HOST_APP_URL="https://api.pxqg.net:8443"
    2) Set REACT_APP_SOCKET_SERVER="wss://api.pxqg.net:9000"
    3) Set REACT_APP_PEERJS_SERVER="api.pxqg.net:9001"
5. Navigate to `./backend/.env`
    1) Set SQL_HOST="your_RDS_endpoint"
    2) Set FRONTEND_URL="https://www.pxqg.net"
    3) Set BACKEND_URL="https://api.pxqg.net:8443"

### Update CORS Credentials
1. Navigate to `./backend/app.js`
2. Update app.cors() to:
    ```javascript
   app.use(cors({
     origin: ["https://www.pxqg.net", "https://pxqg.net", "https://api.pxqg.net"],
   }));
   ```
3. Update socket.io server to:
    ```javascript
    const io = new Server(server, {
        cors: {
            origin: ["https://www.pxqg.net", "https://pxqg.net", "https://api.pxqg.net"],
            methods: ["GET", "POST"],
            credentials: true
        },
        path: '/socket.io/'
    });
    ```