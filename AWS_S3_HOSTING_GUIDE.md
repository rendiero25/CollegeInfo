# ☁️ DEPLOY TO AWS S3 - Full Setup Guide

## 🚀 **Quick Setup (5 minutes)**

### **1. Install AWS CLI**
```bash
# Windows (using chocolatey)
choco install awscli

# Or download installer from: https://awscli.amazonaws.com/AWSCLIV2.msi
```

### **2. Configure AWS CLI**
```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Default region: us-east-1
# Default output format: json
```

### **3. Create S3 Bucket**
```bash
# Create bucket (name must be globally unique)
aws s3 mb s3://your-unique-bucket-name

# Enable static website hosting
aws s3 website s3://your-unique-bucket-name --index-document index.html --error-document index.html
```

### **4. Set Bucket Policy for Public Access**
Create `bucket-policy.json`:
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::your-unique-bucket-name/*"
        }
    ]
}
```

Apply policy:
```bash
aws s3api put-bucket-policy --bucket your-unique-bucket-name --policy file://bucket-policy.json
```

### **5. Deploy**
```bash
# Windows
deploy-aws.bat

# Your site will be live at:
# http://your-unique-bucket-name.s3-website-us-east-1.amazonaws.com
```

---

## 💰 **Pricing**
- **Storage**: $0.023/GB/month
- **Requests**: $0.0004 per 1,000 requests
- **Data Transfer**: $0.09/GB (first 1GB free)
- **Typical small website**: ~$1-5/month

---

## ✅ **Pros**
- Extremely reliable (99.999999999% durability)
- Global CDN with CloudFront
- Automatic scaling
- Very cost-effective
- Professional enterprise solution

## ❌ **Cons**
- Requires AWS account setup
- Learning curve for AWS services
- Not as simple as drag-and-drop

---

## 🎯 **Best For**
- Professional/business websites
- High-traffic applications
- Long-term projects
- Teams familiar with AWS
