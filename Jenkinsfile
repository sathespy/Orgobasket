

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

        stage('Build  Backend') {
            steps {
                dir(WORKSPACE_BACKEND) {
                    // Run Maven clean and package
                  sh 'mvn clean package'
                }
            }
        }

        stage('Build and Test backend') {
            steps {
                sshagent(['ashdip-new-deployment-55']) {
                    sh '''
                        scp -o StrictHostKeyChecking=no -r ${WORKSPACE_BACKEND} ${REMOTE_USER}@${REMOTE_SERVER}:${REMOTE_BACKEND} 
                        scp -o StrictHostKeyChecking=no ${WORKSPACE_BACKEND}/target/*.jar ${REMOTE_USER}@${REMOTE_SERVER}:${REMOTE_BACKEND_DIR}
                        ssh -o StrictHostKeyChecking=no ${REMOTE_USER}@${REMOTE_SERVER} "pm2 delete orgobasket.com-backend || true && lsof -t -i:8156 | xargs -r kill -9"
                        #ssh -o StrictHostKeyChecking=no ${REMOTE_USER}@${REMOTE_SERVER} "lsof -t -i:8156 | xargs -r kill -9"
                        #ssh -o StrictHostKeyChecking=no ${REMOTE_USER}@${REMOTE_SERVER} "nohup java -jar -Dserver.port=8156 ${REMOTE_BACKEND_DIR}backend-0.0.1-SNAPSHOT.jar > ${REMOTE_BACKEND_DIR}orgobasket.com.log 2>&1 &"
                        ssh -o StrictHostKeyChecking=no ${REMOTE_USER}@${REMOTE_SERVER} "pm2 start \\"java -Dserver.port=8156 -jar /home/orgobasket.com/backend/orgobasket.com-backend-0.0.1-SNAPSHOT.jar\\" --name orgobasket.com-backend"
                        # Run remote backend commands via SSH
                        
                    '''
                }
            }
        }

        stage('Build and Test frontend') {
            steps {
                sshagent(['ashdip-new-deployment-55']) {
                    sh '''
                        scp -o StrictHostKeyChecking=no -r ${WORKSPACE_FRONTEND}/* ${REMOTE_USER}@${REMOTE_SERVER}:${REMOTE_FRONTEND_DIR}
                        ssh -o StrictHostKeyChecking=no ${REMOTE_USER}@${REMOTE_SERVER} '
                            

                            
                            cd /home/orgobasket.com/public_html &&
                            pm2 delete orgobasket.com-frontend || true &&
                            rm -rf node_modules .next &&
                            npm install &&
                            npm run build &&
                            
                            pm2 start npm --name orgobasket.com-frontend -- start &&
                            pm2 save
                        '
                        # Set permissions on backend and frontend directories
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
                    body: """The build for ${env.JOB_NAME} (${env.BUILD_NUMBER}) has finished with status: ${buildStatus}
You can access the build details here: ${env.BUILD_URL}
Attached are the build logs for your reference.""",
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
