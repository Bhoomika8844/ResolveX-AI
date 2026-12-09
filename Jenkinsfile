
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'ResolveX AI source code checked out.'
            }
        }

        stage('Validate Project') {
            steps {
                sh '''
                    test -f backend/Dockerfile
                    test -f frontend/Dockerfile
                    test -f docker-compose.yml
                    echo "Project validation passed."
                '''
            }
        }

        stage('Build Backend') {
            steps {
                sh 'docker build -t resolvex-backend:${BUILD_NUMBER} ./backend'
            }
        }

        stage('Build Frontend') {
            steps {
                sh 'docker build -t resolvex-frontend:${BUILD_NUMBER} ./frontend'
            }
        }
    }

    post {
        success {
            echo 'ResolveX AI pipeline completed successfully!'
        }
        failure {
            echo 'ResolveX AI pipeline failed. Check the logs.'
        }
    }
}
