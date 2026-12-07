# Uppladdare för Ultim8HP: väljer ut sajtens filer, kontrollerar länkar och
# laddar upp till Misshosting via FTPS. Kör en gång och avslutas sedan.
FROM alpine:3.20
RUN apk add --no-cache bash lftp ca-certificates tzdata
ENV TZ=Europe/Stockholm
COPY publicera.sh /usr/local/bin/publicera.sh
RUN sed -i 's/\r$//' /usr/local/bin/publicera.sh && chmod +x /usr/local/bin/publicera.sh
CMD ["/usr/local/bin/publicera.sh"]
