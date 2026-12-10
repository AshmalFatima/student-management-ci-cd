pipeline {
    agent any

    triggers {
        githubPush()
    }

    environment {
        EMAIL_TO = 'ashmalfatima25@gmail.com'
    }

    options {
        timestamps()
    }

    stages {

        stage('Code Linting') {
            steps {
                sh '''
                    docker run --rm \
                    -v "$WORKSPACE:/workspace" \
                    -w /workspace \
                    node:22-alpine \
                    sh -c "npm ci && npm run lint"
                '''
            }
        }

        stage('Code Build') {
            steps {
                sh 'docker compose build app tests'
            }
        }

        stage('Containerized Deployment') {
            steps {
                sh '''
                    docker compose up -d db app

                    for i in $(seq 1 30); do
                        if curl -fsS http://localhost:8081/health; then
                            echo "Application is running."
                            exit 0
                        fi
                        echo "Waiting for application..."
                        sleep 2
                    done

                    echo "Application failed to start."
                    exit 1
                '''
            }
        }

        stage('Containerized Selenium Testing') {
            steps {
                sh '''
                    mkdir -p reports
                    docker compose --profile testing run --rm tests
                '''
            }
        }
    }

    post {
        always {
            junit testResults: 'reports/report.xml',
                  allowEmptyResults: true

            archiveArtifacts artifacts: 'reports/report.xml',
                             allowEmptyArchive: true
        }

        success {
            emailext(
                to: "${EMAIL_TO}",
                subject: "SUCCESS: Build #${BUILD_NUMBER}",
                body: """
                Jenkins Build Successful

                Build Number: ${BUILD_NUMBER}
                Status: SUCCESS
                Jenkins URL: ${JENKINS_URL}
                Build URL: ${BUILD_URL}

                Selenium test report is attached.
                """,
                attachmentsPattern: 'reports/report.xml'
            )
        }

        failure {
            emailext(
                to: "${EMAIL_TO}",
                subject: "FAILURE: Build #${BUILD_NUMBER}",
                body: """
                Jenkins Build Failed

                Build Number: ${BUILD_NUMBER}
                Status: FAILURE
                Jenkins URL: ${JENKINS_URL}
                Build URL: ${BUILD_URL}

                Selenium test report is attached if available.
                """,
                attachmentsPattern: 'reports/report.xml'
            )
        }

        cleanup {
            sh 'docker compose down --remove-orphans || true'
        }
    }
}

