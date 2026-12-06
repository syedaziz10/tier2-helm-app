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
        
        
        stage('Build Frontend') {
            steps {
                sh "docker build -t ${DOCKER_USER}/tier2-frontend:${IMAGE_TAG} -t ${DOCKER_USER}/tier2-frontend:latest ./frontend"
            }
        }

        stage('Push Frontend to Docker Hub') {
            steps {
                script {
                    withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', passwordVariable: 'DOCKER_PASS', usernameVariable: 'DOCKER_USER')]) {
                        sh "echo ${DOCKER_PASS} | docker login -u ${DOCKER_USER} --password-stdin"
                        sh "docker push ${DOCKER_USER}/tier2-frontend:${IMAGE_TAG}"
                        sh "docker push ${DOCKER_USER}/tier2-frontend:latest"
                    }
                }
            }
        }

        stage('Deploy via Helm') {
            steps {
                script {
                    sh "helm upgrade --install my-database ./helm-database"
                    sh "helm upgrade --install my-frontend ./helm-frontend --set image.tag=${IMAGE_TAG}"
                }
            }
        }
    }
}