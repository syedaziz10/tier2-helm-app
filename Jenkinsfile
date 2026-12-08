pipeline {
    agent any

    environment {
        DOCKER_USER = "syedaziz10"
        IMAGE_TAG = "${BUILD_NUMBER}"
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
                sh "docker build -t ${DOCKER_USER}/tier3-frontend:${IMAGE_TAG} -t ${DOCKER_USER}/tier3-frontend:latest ./frontend"
                sh "docker build -t ${DOCKER_USER}/tier3-backend:${IMAGE_TAG} -t ${DOCKER_USER}/tier3-backend:latest ./backend"
            }
        }

        stage('Push Images to Docker Hub') {
            steps {
                script {
                    withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', passwordVariable: 'DOCKER_PASS', usernameVariable: 'DOCKER_USER')]) {
                        sh "echo ${DOCKER_PASS} | docker login -u ${DOCKER_USER} --password-stdin"
                        
                        sh "docker push ${DOCKER_USER}/tier3-frontend:${IMAGE_TAG}"
                        sh "docker push ${DOCKER_USER}/tier3-frontend:latest"
                        
                        sh "docker push ${DOCKER_USER}/tier3-backend:${IMAGE_TAG}"
                        sh "docker push ${DOCKER_USER}/tier3-backend:latest"
                    }
                }
            }
        }

        stage('Deploy via Helm') {
            steps {
                script {
                    // CHANGE 1: Wrap the deployment in withCredentials to pull from Jenkins Secrets
                    withCredentials([string(credentialsId: 'db-password', variable: 'DB_PASS')]) {
                        
                        // CHANGE 2: Inject the password into the Database deployment
                        sh "helm upgrade --install my-database ./helm-database --set env.POSTGRES_PASSWORD=${DB_PASS}"
                        
                        // CHANGE 3: Inject the password into the Backend deployment
                        sh "helm upgrade --install my-backend ./helm-backend --set image.tag=${IMAGE_TAG} --set env.DB_PASSWORD=${DB_PASS}"
                        
                        // Frontend stays the same (it doesn't need the DB password)
                        sh "helm upgrade --install my-frontend ./helm-frontend --set image.tag=${IMAGE_TAG}"
                    }
                }
            }
        }
    }
}
