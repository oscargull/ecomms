FROM eclipse-temurin:21-jdk-jammy

# create a dedicated usuario
RUN useradd -m admin
WORKDIR /home/admin

COPY ./target/locallyapp-0.0.1-SNAPSHOT.jar /home/admin/locallyapp.jar

ENTRYPOINT ["java", "-jar", "/home/admin/locallyapp.jar"]