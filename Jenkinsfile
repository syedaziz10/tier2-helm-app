pipeline {
    agent any

    environment {
        DOCKER_USER = "syedaziz10"
        // NEW: We use the first 7 characters of the Git commit hash as the tag!
        IMAGE_TAG = "${GIT_COMMIT.take(7)}" 
        KUBECONFIG = "/var/jenkins_home/.kube/jenkins-config"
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

        // NEW STAGE: Scan for vulnerabilities
        stage('Security Scan (Trivy)') {
            steps {
                sh "trivy image --exit-code 1 --severity CRITICAL ${DOCKER_USER}/tier3-backend:${IMAGE_TAG}"
                sh "trivy image --exit-code 1 --severity CRITICAL ${DOCKER_USER}/tier3-frontend:${IMAGE_TAG}"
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
                    withCredentials([string(credentialsId: 'db-password', variable: 'DB_PASS')]) {
                        sh "helm upgrade --install my-database ./helm-database --set env.POSTGRES_PASSWORD=${DB_PASS}"
                        sh "helm upgrade --install my-backend ./helm-backend --set image.tag=${IMAGE_TAG} --set env.DB_PASSWORD=${DB_PASS}"
                        sh "helm upgrade --install my-frontend ./helm-frontend --set image.tag=${IMAGE_TAG}"
                    }
                }
            }
        }
    }
}
