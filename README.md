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

### HTTPS Setup 
1. Navigate to "Certificate Manager"
2. Click on "Request"
3. Click "Next" ensuring "Request a public certificate" is selected
4. Enter "*.pxqg.net" for the domain name
5. Click "Add another name to this certificate" and enter "pxqg.net"
6. Click "Request"

### Create ECR repositories
1. Navigate to "ECR"
2. Click "Create Repository"
3. In General Settings, name the repository "pxqg-frontend"
4. Click "Create"
5. Repeat steps 3-4 with another repository named "pxqg-backend"

### Create Target Groups
1. Navigate to "EC2"
2. Click "Target Groups" on the left dashboard
3. Click "Create target group"
4. In Basic Configuration, select "IP address"
5. Create 4 target groups with configurations:
  1. target group name - "pxqg-frontend-tg"; Protocol : Port - TCP 80; Next -> Create target group
  2. target group name - "pxqg-backend-tg"; Protocol : Port - TCP 8080; Next -> Create target group
  3. target group name - "pxqg-peerjs"; Protocol : Port - TCP 9001; Next -> Create target group
  4. target group name - "pxqg-socket"; Protocol : Port - TCP 9000; Next -> Create target group

### Create a NLB
1. Navigate to "EC2"
2. Click "Load Balancers" on the left dashboard
3. Click "Create load balancer"
4. Select "Network Load Balancer"
5. In Basic Configuration, name the NLB "pxqg-nlb"
6. In Network mapping, select the us-east-2a availability zone
7. In Listeners and routing, create 5 listeners:
  1. Protocol - TCP; Port - 80; Default action - pxqg-frontend-tg
  2. Protocol - TCP; Port - 8080; Default action - pxqg-backend-tg
  3. Protocol - TCP; Port - 9001; Default action - pxqg-peerjs
  4. Protocol - TCP; Port - 9000; Default action - pxqg-socket
  5. Protocol - TLS; Port - 443; Default action - pxqg-frontend-tg; Certificate source - From ACM -> select *.pxqg.net

### Create a Subnet group
1. Navigate to "RDS"
2. Click "Subnet groups"
3. Click "Create DB subnet group"
4. In Subnet group details, Name - "pxqg-public-subnet-group"; Description - "default public subnets"; VPC - Default VPC
5. In Add subnets, select all availability zones; select all available public subnets
6. Click "Create"

### Create a RDS
1. Navigate to "RDS"
2. Click "Create database"
3. In Engine options, select "MySQL"
4. In Templates, select "Free tier"
5. In Settings, name the DB "pxqg-db"
6. In Credential Settings, Master username - "root"; Credentials management - "Self managed"; Master password - "your_MySQL_password"
7. In Connectivity, select pxqg-public-subnet-group, select "Yes" for public access, select "us-east-2a" for Availability Zone
8. Keep all other settings default
9. Click "Create database"

### Modify security groups
1. Navigate to "EC2"
2. Click "Load Balancers" on the left dashboard
3. Select "pxqg-nlb"
4. Select the "security" tab
5. Click on the Security Group ID
6. Click "Edit inbound rules"
7. Create these rules:
  1. Type - "MYSQL/Aurora"; Port range - 3306; Source - Anywhere-IPv4
  2. Type - "HTTP"; Port range - 80; Source - Anywhere-IPv4
  3. Type - "Custom TCP"; Port range - 8080; Source - Anywhere-IPv4
  4. Type - "Custom TCP"; Port range - 9000; Source - Anywhere-IPv4
  5. Type - "Custom TCP"; Port range - 9001; Source - Anywhere-IPv4
  6. Type - "HTTPS"; Port range - 443; Source: Anywhere-IPv4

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

### Create ECS cluster
1. Navigate to "ECS"
2. Click "Create Cluster"
3. In Cluster Configuration, name the cluster "pxqg-cluster"
4. Click "Create"

### Create Task Definitions
1. Navigate to "Task definitions"
2. Click "Create new task definition"
3. Create two task definitions:
    1. Frontend task
        - Task definition family - "pxqg-frontend-task"
        - Container - Name - "frontend"; Image URI - "pxqg_frontend_URI" (from ECR)
        - Click "Create"
    2. Backend Task
        - Task definition family - "pxqg-backend-task"
        - Container - Name - "backend"; Image URI - "pxqg_backend_URI" (from ECR);
        - Port mappings:
        1. Container port - 8080; Protocol - TCP; App protocol - HTTP
        2. Container port - 9000; Protocol - TCP; App protocol - HTTP
        3. Container port - 9001; Protocol - TCP; App protocol - HTTP
        - Environment variables :
        1. Key - "ENV"; Value - "myDB"
        2. Key - "SESSIONS_DIR"; Value - "assets"
        3. Key - "SQL_HOST"; Value - "your_pxqg_db_endpoint"
        4. Key - "SQL_PASSWORD"; Value - "your_RDS_password"
        5. Key - "SQL_PORT"; Value - "3306"
        6. Key - "SQL_USER"; Value - "root"
    - Click "Create"

### Create ECS Services
1. Navigate to "ECS"
2. Click on "pxqg-cluster"
3. In the Services tab, click "Create"
4. Create two services:
    1. Frontend Service
        - In Compute configuration, set Base to 1
        - In Deployment configuration, Family - "pxqg-frontend-task"; Service name - "pxqg-frontend-service"
        - In Networking, select the public us-east-2a subnet
        - In Load balancing, select "Network Load Balancer"; for Load balancer, select "pxqg-nlb"; In Listener, select "Use an existing listener" and choose "80:TCP"
        - Click "Create"
    2. Backend Service
        - In Computer configuration, set Base to 1
        - In Deployment configuration, Family - "pxqg-backend-task"; Service name - "pxqg-backend-service"
        - In Networking, select the public us-east-2a subnet
        - In Load balancing, select "Network Load Balancer"; for Load balancer, select "pxqg-nlb"; In Listener, select "Use an existing listener" and choose "8080:TCP"
        - Click "Create"
    - Note: It is okay if these fail. This just means we haven't pushed our container images to ECS yet

### Register Target Groups
1. Navigate to "EC2"
2. Click "Target Groups" on the left dashboard
3. Copy the ARNs for "pxqg-backend-tg", "pxqg-peerjs", and "pxqg-socket" and save them in a local file
4. Navigate to "CloudShell"
5. Steps 6 and 7 are to verify that the CloudShell commands work correctly and to confirm your configurations
6. Run the command: 
    ```bash
    aws ecs list-services --cluster pxqg-cluster --region us-east-2
    ```
    You should see the "pxqg-backend-service" and "pxqg-frontend-service":
    ```json
    {
        "serviceArns": [
            "arn:aws:ecs:us-east-2:730335673646:service/pxqg-cluster/pxqg-backend-service",
            "arn:aws:ecs:us-east-2:730335673646:service/pxqg-cluster/pxqg-frontend-service"
        ]
    }
    ```
7. Run the following command to inspect the backend service configuration:
    ```bash
    aws ecs describe-services --cluster pxqg-cluster --services pxqg-backend-service --region us-east-2
    ```
8. Run the command below, replacing each your_..._ARN with the corresponding ARN you saved earlier
    ```bash
    aws ecs update-service \
    --cluster pxqg-cluster \
    --service pxqg-backend-service \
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

### Set GitHub Actions secrets
1. Ask PI for steps in creating Access keys (very confidential)
2. Navigate to the "pxqg-compile" repository in GitHub
3. Click on "Settings"
4. Click on "Secrets and variables" on the left dashboard, then Actions
5. Click "New repository secret"
6. Create two Action secrets:
   1. Name - "AWS_ACCESS_KEY_ID"; Secret - "your_aws_access_key_id"
   2. Name - "AWS_SECRET_ACCESS_KEY"; Secret - "your_aws_secret_access_key"

### Connect Route 53 DNS to ECS
1. Navigate to "Route 53"
2. Click "Hosted zones"
3. Click "pxqg.net"
4. Create three records:
    1. Record name - "www"; Check Alias -> endpoint - "Alias to Network Load Balancer" -> Choose Region - US East (Ohio) -> Choose "pxqg-nlb"
    2. Record name - "api"; Check Alias -> endpoint - "Alias to Network Load Balancer" -> Choose Region - US East (Ohio) -> Choose "pxqg-nlb"
    3. Record name - ""; Check Alias -> endpoint - "Alias to Network Load Balancer" -> Choose Region - US East (Ohio) -> Choose 
    "pxqg-nlb"

### Edit Environment Variables in the Application
1. Navigate to "./frontend/.env"
2. Set REACT_HOST_APP_URL="http://api.pxqg.net:8080"
3. Set REACT_APP_SOCKET_SERVER="http://api.pxqg.net:9000"
4. Set REACT_APP_PEERJS_SERVER="api.pxqg.net:9001"
5. Navigate to "./backend/.env"
6. Set SQL_HOST="your_RDS_endpoint"
7. Set FRONTEND_URL="http://www.pxqg.net"
8. Set BACKEND_URL="http://api.pxqg.net:8080"

### Update CORS Credentials
1. Navigate to "./backend/app.js"
2. Update app.cors() to:
    ```javascript
   app.use(cors({
     origin: ["http://www.pxqg.net", "http://api.pxqg.net"],
   }));
   ```