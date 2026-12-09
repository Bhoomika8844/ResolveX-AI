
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
                    echo "Project structure validation passed."
                '''
            }
        }

        stage('Build Backend Image') {
            steps {
                sh '''
                    docker build \
                    -t resolvex-backend:${BUILD_NUMBER} \
                    ./backend
                '''
            }
        }

        stage('Build Frontend Image') {
            steps {
                sh '''
                    docker build \
                    -t resolvex-frontend:${BUILD_NUMBER} \
                    ./frontend
                '''
            }
        }
    }

    post {
        success {
            echo 'ResolveX AI CI pipeline completed successfully!'
        }

        failure {
            echo 'ResolveX AI CI pipeline failed. Check the stage logs.'
        }
    }
}
