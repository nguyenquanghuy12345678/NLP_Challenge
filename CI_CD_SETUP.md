# CI/CD Documentation

## 🚀 GitHub Actions Workflows

This project now includes comprehensive CI/CD pipelines using GitHub Actions.

### Workflows Overview

#### 1. **Backend CI** (`.github/workflows/backend-ci.yml`)
Automatically runs on:
- Push to `main` or `develop` branches (when Python files change)
- Pull requests to `main` or `develop` branches

**Features:**
- ✅ Multi-version Python testing (3.9, 3.10, 3.11)
- ✅ Code formatting check with Black
- ✅ Linting with flake8
- ✅ Type hints checking with mypy
- ✅ Security scanning with bandit
- ✅ Code complexity analysis with radon
- ✅ Dependency validation
- ✅ Flask app initialization check

#### 2. **Frontend CI** (`.github/workflows/frontend-ci.yml`)
Automatically runs on:
- Push to `main` or `develop` branches (when frontend files change)
- Pull requests to `main` or `develop` branches

**Features:**
- ✅ Multi-version Node.js testing (16.x, 18.x, 20.x)
- ✅ ESLint code quality check
- ✅ Unit tests with coverage
- ✅ Production build verification
- ✅ Build size analysis
- ✅ Dependency security audit
- ✅ Unused dependencies check
- ✅ Build artifacts upload

#### 3. **Main CI Pipeline** (`.github/workflows/main-ci.yml`)
Master orchestration workflow that:
- Detects which parts of the codebase changed
- Triggers only relevant sub-workflows
- Provides unified pipeline summary
- Can be manually triggered via `workflow_dispatch`

#### 4. **Docker Build & Deploy** (`.github/workflows/docker-deploy.yml`)
Builds and deploys Docker images:
- Builds separate images for backend and frontend
- Pushes to GitHub Container Registry (ghcr.io)
- Supports semantic versioning with Git tags
- Uses Docker layer caching for faster builds
- Ready for production deployment configuration

---

## 🐳 Docker Support

### Files Created:
1. **`Dockerfile.backend`** - Backend containerization
2. **`frontend/Dockerfile`** - Frontend containerization (multi-stage build)
3. **`docker-compose.yml`** - Full stack orchestration

### Quick Start with Docker:

```bash
# Build and run all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## 📋 Setup Instructions

### 1. Enable GitHub Actions
GitHub Actions are enabled by default. Just push your code to GitHub.

### 2. Configure Secrets (Optional for Docker Registry)
If using private container registry:
```
Settings → Secrets and variables → Actions → New repository secret
```

### 3. Branch Protection Rules (Recommended)
```
Settings → Branches → Add branch protection rule
- Branch name pattern: main
- ☑ Require status checks to pass before merging
- Select: Backend CI, Frontend CI
- ☑ Require branches to be up to date before merging
```

---

## 🔧 Local Development

### Backend
```bash
# Activate virtual environment
.venv\Scripts\Activate.ps1  # Windows
source .venv/bin/activate    # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Run backend
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm start
```

### Run with Docker (Recommended)
```bash
docker-compose up
```

---

## 📊 CI/CD Pipeline Flow

```
Push/PR to GitHub
    ↓
Main CI Pipeline
    ↓
Detect Changes
    ↓
    ├─→ Backend Changed? → Backend CI
    │   ├─ Lint & Format
    │   ├─ Security Scan
    │   ├─ Run Tests
    │   └─ Build Check
    │
    └─→ Frontend Changed? → Frontend CI
        ├─ Lint & Format
        ├─ Run Tests
        ├─ Build Production
        └─ Security Audit
    ↓
Summary Report
    ↓
Docker Build (on main branch)
    ↓
Deploy (configure your target)
```

---

## 🎯 Best Practices

1. **Always run tests locally** before pushing:
   ```bash
   # Backend
   flake8 *.py
   black --check *.py
   
   # Frontend
   cd frontend
   npm test
   npm run build
   ```

2. **Use conventional commits** for better changelog:
   ```
   feat: add new feature
   fix: bug fix
   docs: documentation update
   style: formatting changes
   refactor: code refactoring
   test: add tests
   chore: maintenance tasks
   ```

3. **Keep model files out of Git** (already in .gitignore):
   - Model files are large and should use Git LFS or separate storage

4. **Monitor pipeline runs**:
   - Go to "Actions" tab in GitHub repository
   - Review failed builds and fix issues promptly

---

## 🔄 Continuous Deployment Options

Configure deployment in `.github/workflows/docker-deploy.yml`:

### Option 1: Deploy to Cloud Run (GCP)
```yaml
- name: Deploy to Cloud Run
  uses: google-github-actions/deploy-cloudrun@v1
  with:
    service: nlp-classifier
    image: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
```

### Option 2: Deploy to Azure
```yaml
- name: Deploy to Azure
  uses: azure/webapps-deploy@v2
  with:
    app-name: nlp-classifier
    images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
```

### Option 3: Deploy to AWS ECS
```yaml
- name: Deploy to ECS
  uses: aws-actions/amazon-ecs-deploy-task-definition@v1
  with:
    task-definition: task-definition.json
    service: nlp-service
    cluster: production
```

### Option 4: Deploy via SSH
```yaml
- name: Deploy to Server
  uses: appleboy/ssh-action@v0.1.7
  with:
    host: ${{ secrets.HOST }}
    username: ${{ secrets.USERNAME }}
    key: ${{ secrets.SSH_KEY }}
    script: |
      cd /app
      docker-compose pull
      docker-compose up -d
```

---

## 📈 Monitoring & Alerts

Add status badges to README.md:

```markdown
![Backend CI](https://github.com/YOUR_USERNAME/NLP_Challenge/workflows/Backend%20CI/badge.svg)
![Frontend CI](https://github.com/YOUR_USERNAME/NLP_Challenge/workflows/Frontend%20CI/badge.svg)
```

---

## 🛠️ Troubleshooting

### Pipeline fails on model loading
- Expected: Model file is not in repository
- Solution: Add model download step or use artifacts

### Docker build fails
- Check Dockerfile syntax
- Ensure all files are copied correctly
- Verify dependencies in requirements.txt/package.json

### Tests fail in CI but pass locally
- Check Python/Node version differences
- Ensure all dependencies are in requirements.txt/package.json
- Check for environment-specific code

---

## 📝 Next Steps

1. ✅ CI/CD pipelines are now configured
2. ⚠️ Configure deployment target in `docker-deploy.yml`
3. ⚠️ Set up branch protection rules
4. ⚠️ Add status badges to README
5. ⚠️ Configure notifications (Slack, email, etc.)
6. ⚠️ Set up monitoring and logging for production

---

## 🤝 Contributing

When contributing, ensure:
1. All CI checks pass
2. Code follows project style guides
3. Tests are included for new features
4. Documentation is updated

Your code will be automatically checked by CI pipelines!
