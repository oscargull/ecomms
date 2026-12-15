FROM eclipse-temurin:21-jdk-jammy

# create a dedicated usuario
RUN useradd -m admin
WORKDIR /home/admin

COPY ./target/ecomms-0.0.1-SNAPSHOT.jar /home/admin/ecomms.jar

ENTRYPOINT ["java", "-jar", "/home/admin/ecomms.jar"]