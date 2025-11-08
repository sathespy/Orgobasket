pipeline {
    agent any

    tools {
        nodejs 'NodeJS 20.11.1'
        maven 'maven3'
    }

    environment {
        REMOTE_USER = 'root'
        REMOTE_SERVER = '147.93.104.55'
        WORKSPACE_BACKEND = "${env.WORKSPACE}/backend"
        WORKSPACE_FRONTEND = "${env.WORKSPACE}/frontend"
        STATIC_DIR = "${WORKSPACE_BACKEND}/src/main/resources/static"
        REMOTE_BACKEND_DIR = "/home/orgobasket.com/backend/"
        REMOTE_BACKEND = "/home/orgobasket.com/"
        REMOTE_FRONTEND_DIR = "/home/orgobasket.com/public_html/"
        TOMCAT_WEBAPPS_DIR = "/opt/projectstomcats/apache-tomcat-10.1.28/webapps/"
        JEN_ARTIFACT = "/var/lib/jenkins/workspace/orgobasket.com/frontend/build_artifact"
    }

    stages {
        stage('Checkout Code') {
            steps {
                git branch: 'main', credentialsId: 'github', url: 'https://github.com/ashdipitsolutions-in/Ashdip-Grocery_mobile-aap.git'
            }
        }

        stage('Build Frontend') {
            steps {
                dir(WORKSPACE_FRONTEND) {
                    sh 'npm install'
                    sh 'npm run build'
                }
            }
        }

        stage('Build Backend') {
            steps {
                dir(WORKSPACE_BACKEND) {
                    sh 'mvn clean package'
                }
            }
        }

        stage('Deploy Backend') {
            steps {
                sshagent(['ashdip-new-deployment-55']) {
                    sh '''
                        echo "Deploying backend to ${REMOTE_SERVER}..."
                        scp -o StrictHostKeyChecking=no -r ${WORKSPACE_BACKEND}/target/*.jar ${REMOTE_USER}@${REMOTE_SERVER}:${REMOTE_BACKEND_DIR}
                        ssh -o StrictHostKeyChecking=no ${REMOTE_USER}@${REMOTE_SERVER} "
                            pm2 delete orgobasket.com-backend || true
                            lsof -t -i:50013 | xargs -r kill -9
                            pm2 start \\"java -Dserver.port=50013 -jar ${REMOTE_BACKEND_DIR}orgo-basket-0.0.1-SNAPSHOT.jar\\" --name orgobasket.com-backend
                        "
                    '''
                }
            }
        }

        stage('Deploy Frontend') {
            steps {
                sshagent(['ashdip-new-deployment-55']) {
                    sh '''
                        echo "Deploying frontend build to ${REMOTE_SERVER}..."
                        scp -o StrictHostKeyChecking=no -r ${WORKSPACE_FRONTEND}/dist/* ${REMOTE_USER}@${REMOTE_SERVER}:${REMOTE_FRONTEND_DIR}
                        ssh -o StrictHostKeyChecking=no ${REMOTE_USER}@${REMOTE_SERVER} "
                            chown -R orgobasket.com:orgobasket.com ${REMOTE_BACKEND_DIR} ${REMOTE_FRONTEND_DIR}
                        "
                    '''
                }
            }
        }
    }

    post {
        always {
            script {
                def buildStatus = currentBuild.result ?: 'SUCCESS'
                emailext(
                    attachLog: true,
                    body: """The build for ${env.JOB_NAME} (${env.BUILD_NUMBER}) has finished with status: ${buildStatus}.
Build details: ${env.BUILD_URL}""",
                    compressLog: true,
                    recipientProviders: [developers()],
                    replyTo: 'sandipmoore.co@gmail.com',
                    subject: "Jenkins Build - ${env.JOB_NAME} - ${buildStatus}",
                    to: 'sandipmoore.co@gmail.com ,jenkins@ashdipitsolutions.in'
                )
            }
        }
    }
}
