#!/bin/bash

# Script para probar notificaciones push usando Firebase Admin SDK
# Uso: ./test-notification.sh [FCM_TOKEN] [title] [body]


FCM_TOKEN=${1:-"c0z6stypQDie_IBNOU2lZU:APA91bHDlfmQq7ULemgSAaQMiNqmi47XFimmgaSjdPn9yHFUQ_anjSVznrTdi10hq7V_DcNTUpra1Hl1P7MtZ5pQm6khk5_Dbhz1Gcr50YBCoKeHpjV74VE"}
TITLE=${2:-"Test Notification"}
BODY=${3:-"Esta es una notificación de prueba desde Spring Boot con timestamp $(date +%s)"}

# Validar que se proporcionó el FCM token
if [ -z "$FCM_TOKEN" ]; then
    echo " Error: FCM Token es requerido"
    echo ""
    exit 1
fi

echo "Enviando notificación push..."
echo "FCM Token: ${FCM_TOKEN:0:20}..."
echo "Título: $TITLE"
echo "Cuerpo: $BODY"
echo ""

# Enviar la petición
RESPONSE=$(curl -s -X POST "http://localhost:8080/api/notifications/test/send-json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fcmToken\": \"$FCM_TOKEN\",
    \"title\": \"$TITLE\",
    \"body\": \"$BODY\",
    \"data\": {
      \"type\": \"test\",
      \"source\": \"script\",
      \"timestamp\": \"$(date +%s)\"
    }
  }" \
  -w "\nHTTP_STATUS:%{http_code}")

  # xtraer el código HTTP
HTTP_CODE=$(echo "$RESPONSE" | grep -o "HTTP_STATUS:[0-9]*" | cut -d: -f2)
BODY=$(echo "$RESPONSE" | sed 's/HTTP_STATUS:[0-9]*$//')

echo "$BODY"
echo ""

#  resultado
if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Notificación enviada exitosamente (HTTP $HTTP_CODE)"
    echo "$BODY" | grep -q "success.*true" && echo "✅ Verificado: success=true"
else
    echo "❌ Error al enviar notificación (HTTP $HTTP_CODE)"
    echo "Revisa los logs de Spring Boot para más detalles"
fi
