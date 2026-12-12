pipeline {
    agent any

    environment {
        DOCKER_USER = "syedaziz10"
        // Uses the first 7 characters of the Git commit hash for immutable tagging
        IMAGE_TAG = "${GIT_COMMIT.take(7)}"
        KUBECONFIG = "/var/jenkins_home/.kube/jenkins-token-config"
    }

    stages {
        stage('Checkout Code') {
            steps {
                git branch: 'main', url: 'https://github.com/syedaziz10/tier2-helm-app.git'
            }
        }
        
        stage('Build Images') {
            steps {
                sh "docker build -t ${DOCKER_USER}/tier3-frontend:${IMAGE_TAG} ./frontend"
                sh "docker build -t ${DOCKER_USER}/tier3-backend:${IMAGE_TAG} ./backend"
            }
        }

        stage('Security Scan (Trivy)') {
            steps {
                // Added --ignorefile to bypass the Windows-specific false positive
                sh "trivy image --timeout 20m --ignorefile .trivyignore --exit-code 1 --severity CRITICAL ${DOCKER_USER}/tier3-backend:${IMAGE_TAG}"
                sh "trivy image --timeout 20m --ignorefile .trivyignore --exit-code 1 --severity CRITICAL ${DOCKER_USER}/tier3-frontend:${IMAGE_TAG}"
            }
        }

        stage('Push Images to Docker Hub') {
            steps {
                script {
                    withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', passwordVariable: 'DOCKER_PASS', usernameVariable: 'DOCKER_USER')]) {
                        sh "echo ${DOCKER_PASS} | docker login -u ${DOCKER_USER} --password-stdin"
                        
                        sh "docker push ${DOCKER_USER}/tier3-frontend:${IMAGE_TAG}"
                        sh "docker push ${DOCKER_USER}/tier3-backend:${IMAGE_TAG}"
                    }
                }
            }
        }

        stage('Deploy via Helm') {
            steps {
                script {
                    // Pulls the DB password securely from Jenkins Credentials
                    withCredentials([string(credentialsId: 'db-password', variable: 'DB_PASS')]) {
                        // Deploy Database with injected secret
                        sh "helm upgrade --install my-database ./helm-database --set env.POSTGRES_PASSWORD=${DB_PASS}"
                        
                        // Deploy Backend with image tag and injected secret
                        sh "helm upgrade --install my-backend ./helm-backend --set image.tag=${IMAGE_TAG} --set env.DB_PASSWORD=${DB_PASS}"
                        
                        // Deploy Frontend with image tag
                        sh "helm upgrade --install my-frontend ./helm-frontend --set image.tag=${IMAGE_TAG}"
                    }
                }
            }
        }
    }
}
