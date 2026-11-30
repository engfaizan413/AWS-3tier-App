# AWS Three-Tier Notes Application

A scalable, highly available three-tier web application deployed on Amazon Web Services (AWS), using EC2, Application Load Balancers, Auto Scaling Groups, and Amazon RDS for MySQL.

## Architecture Diagram

![AWS Three-Tier Architecture](architecture/aws-architecture.png)

## Project Overview

This project demonstrates the deployment of a three-tier web application on AWS.

The application is divided into three independent layers:

- **Frontend:** Hosts the web interface using Nginx on Amazon EC2.
- **Backend:** Runs the application API using Node.js on Amazon EC2.
- **Database:** Stores application data using Amazon RDS for MySQL.

The infrastructure is deployed inside a custom Amazon VPC spanning two Availability Zones, with separate public and private subnets.

Application Load Balancers distribute incoming traffic, while Auto Scaling Groups manage EC2 instance capacity.

## AWS Services Used

| Service | Purpose |
|---|---|
| Amazon VPC | Isolated networking environment |
| Public Subnets | Host frontend EC2 instances |
| Private Subnets | Host backend EC2 instances |
| Internet Gateway | Provides internet connectivity to public subnets |
| NAT Gateway | Provides outbound internet connectivity to private subnets |
| Amazon EC2 | Hosts frontend and backend applications |
| Application Load Balancer | Distributes incoming application traffic |
| Auto Scaling Groups | Automatically manage EC2 instance capacity |
| Amazon RDS for MySQL | Managed relational database |
| Security Groups | Control traffic between application components |

## Network Architecture

The application is deployed inside a single VPC spanning two Availability Zones.

### VPC and Subnets

Four subnets are configured:

| Availability Zone | Subnet | Purpose |
|---|---|---|
| AZ-a | Public Subnet | Frontend EC2 |
| AZ-b | Public Subnet | Frontend EC2 |
| AZ-a | Private Subnet | Backend EC2 |
| AZ-b | Private Subnet | Backend EC2 |

### Route Tables

Two route tables are configured:

**Public Route Table**
- Associated with both public subnets.
- Default route (0.0.0.0/0) points to the Internet Gateway.
- Enables internet connectivity for public resources.

**Private Route Table**
- Associated with both private subnets.
- Default route (0.0.0.0/0) points to the NAT Gateway.
- Allows private instances to access the internet for outbound connections without being directly exposed to inbound internet traffic.

## Application Architecture

### 1. Frontend Layer

- Two EC2 instances deployed across two Availability Zones.
- Nginx serves the frontend application.
- Both instances host the same application code.
- An internet-facing Application Load Balancer distributes incoming HTTP traffic.
- A dedicated Frontend Auto Scaling Group manages frontend instance capacity.

### 2. Backend Layer

- Two EC2 instances deployed across two Availability Zones.
- Node.js runs the backend API.
- Both instances host the same backend application.
- An internal Application Load Balancer distributes requests to healthy backend instances.
- A dedicated Backend Auto Scaling Group manages backend instance capacity.

### 3. Database Layer

- Amazon RDS for MySQL.
- Deployed inside the same VPC.
- Configured as a Single-AZ database due to free-tier lab limitations.
- Accepts database connections only from the backend security group.
- Uses TCP port 3306.

## Traffic Flow

1. Users access the application through the internet-facing Application Load Balancer.
2. The public ALB forwards HTTP requests to healthy frontend EC2 instances.
3. The frontend communicates with the internal Application Load Balancer for API requests.
4. The internal ALB forwards requests to healthy backend EC2 instances.
5. The Node.js backend processes requests and communicates with Amazon RDS for MySQL.
6. Database responses return through the backend and frontend to the user's browser.

## Security Groups

The following security groups enforce controlled communication between application components.

| Security Group | Attached To | Inbound Rule |
|---|---|---|
| Internet-ALB-SG | Internet-facing ALB | HTTP 80 from 0.0.0.0/0 |
| Frontend-EC2-SG | Frontend EC2 instances | HTTP 80 from Internet-ALB-SG |
| Internal-ALB-SG | Internal ALB | TCP 3000 from Frontend-EC2-SG |
| Backend-EC2-SG | Backend EC2 instances | TCP 3000 from Internal-ALB-SG |
| RDS-SG | RDS MySQL | MySQL 3306 from Backend-EC2-SG |

This configuration follows the principle of least-privilege network access, allowing each component to communicate only with its required upstream or downstream component.

## High Availability and Scalability

The project incorporates the following mechanisms:

**Multi-AZ Application Deployment**
- Frontend instances are distributed across two Availability Zones.
- Backend instances are distributed across two Availability Zones.
- Load balancers distribute requests across healthy targets.

**Auto Scaling**
- Separate Auto Scaling Groups for frontend and backend.
- Each group independently manages its respective EC2 instances.
- Instance capacity can adjust according to configured scaling policies.

**Health Checks**
- Application Load Balancers monitor target health.
- Unhealthy targets are excluded from normal traffic distribution.

**Database Availability**
- RDS is configured as Single-AZ for this lab.
- Database-level Multi-AZ failover is not implemented.

## Application Screenshots

### VPC and Networking

![Screenshot of VPC](/Screenshots/01-vpc-overview.png)
![Screenshot of subnets](/Screenshots/02-subnets.png)
![Screenshot of route table](/Screenshots/03-route-tables.png)
![Screenshot of internet gateway](/Screenshots/04-internet-gateway.png)
![Screenshot of nat gateway](/Screenshots/05-nat-gateway.png)

### EC2 Instances

![Screenshot of Instances](/Screenshots/06-ec2-instances.png).

### Load Balancers and Target Groups

![Screenshot of ALB](/Screenshots/08-internet-alb.png)
![Screenshot of ALB](/Screenshots/09-internal-alb.png)
![Screenshot of Target Group](/Screenshots/10-target-groups.png)

### Auto Scaling Groups

![Screenshot of frontend asg](/Screenshots/11-frontend-asg.png)
![Screenshot of backend Asg](/Screenshots/12-backend-asg.png)

### Database and Security

![Screenshot of db](/Screenshots/13-rds-database.png)
![Screenshot of security groups](/Screenshots/14-security-groups.png)

### Application in Action

![Screenshot o working application](/Screenshots/15-application-working.png)

## Key Learning Outcomes

Through this project, I gained practical experience with:

- Designing and deploying a multi-AZ VPC architecture.
- Configuring public and private subnets.
- Implementing Internet Gateway and NAT Gateway connectivity.
- Deploying frontend and backend applications on EC2.
- Configuring internet-facing and internal Application Load Balancers.
- Implementing separate Auto Scaling Groups.
- Integrating Amazon RDS for MySQL with a backend application.
- Configuring security groups for controlled communication.
- Understanding high availability, scalability and network isolation in AWS.

## Limitations

- Amazon RDS is deployed in Single-AZ mode due to free-tier lab limitations.
- Database-level high availability and automatic Multi-AZ failover are not implemented.
- The project demonstrates application-tier scaling; database scaling is not implemented.

## Author

**Faizan Afzal**

System Engineer | Cloud & Infrastructure Enthusiast

GitHub: [Your GitHub Profile](https://github.com/engfaizan413)

LinkedIn: [Faizan Afzal](https://www.linkedin.com/in/faizan-afzal-b2bb65218/)

---

*This project was deployed as a hands-on AWS learning project to demonstrate practical cloud infrastructure and application deployment skills.*