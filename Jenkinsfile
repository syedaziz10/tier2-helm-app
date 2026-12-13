pipeline {
    agent any

    environment {
        DOCKER_USER = "host.docker.internal:8082"
        IMAGE_TAG = "${GIT_COMMIT.take(7)}"
        KUBECONFIG = "/var/jenkins_home/.kube/jenkins-token-config"
    }

    stages {
        stage('Checkout Code') {
            steps {
                git branch: 'main', url: 'https://github.com/syedaziz10/tier2-helm-app.git'
            }
        }
        
        // NEW STAGE: Static Application Security Testing (SAST)
        stage('SonarQube Analysis') {
            steps {
                withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]) {
                    sh """
                        sonar-scanner \
                        -Dsonar.projectKey=tier3-app \
                        -Dsonar.sources=./frontend,./backend \
                        -Dsonar.host.url=http://host.docker.internal:9000 \
                        -Dsonar.login=\${SONAR_TOKEN}
                    """
                }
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
                sh "trivy image --timeout 20m --ignorefile .trivyignore --exit-code 1 --severity CRITICAL ${DOCKER_USER}/tier3-backend:${IMAGE_TAG}"
                sh "trivy image --timeout 20m --ignorefile .trivyignore --exit-code 1 --severity CRITICAL ${DOCKER_USER}/tier3-frontend:${IMAGE_TAG}"
            }
        }

        stage('Push Images to Nexus') {
            steps {
                script {
                    withCredentials([usernamePassword(credentialsId: 'nexus-creds', passwordVariable: 'NEXUS_PASS', usernameVariable: 'NEXUS_USER')]) {
                        sh "echo ${NEXUS_PASS} | docker login host.docker.internal:8082 -u ${NEXUS_USER} --password-stdin"
                        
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
