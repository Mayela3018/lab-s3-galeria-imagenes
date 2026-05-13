# ☁️ Lab S3 - Galería de Imágenes con AWS S3

![AWS](https://img.shields.io/badge/AWS-S3-orange?style=for-the-badge&logo=amazon-aws)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js)
![Express](https://img.shields.io/badge/Express-4.x-black?style=for-the-badge&logo=express)

Aplicación web para gestionar imágenes en Amazon S3 usando **Presigned URLs** de forma segura. El bucket permanece privado y las credenciales de AWS nunca se exponen al frontend.

---

## 🏗️ Arquitectura

+-------------+    1) POST /api/upload-url    +-----------+
│             │ --------------------------->  │           │
│  Navegador  │  2) Presigned URL (PUT)        │  Backend  │
│  (Frontend) │ <---------------------------  │  Node.js  │
│             │                               │           │
│             │  3) PUT imagen directo ------> │  Amazon   │
│             │     a S3                       │    S3     │
+-------------+                               +-----------+
│
IAM Role con permisos
mínimos sobre el bucket

> El archivo viaja directamente del navegador a S3 sin pasar por el backend. El backend solo emite URLs prefirmadas de corta duración.

---

## ✨ Funcionalidades

- 📤 Subir imágenes JPG, PNG y WEBP directamente a S3
- 🖼️ Galería visual con todas las imágenes del bucket
- 🗑️ Eliminar imágenes desde la galería
- 🔐 Presigned URLs para subida (5 min) y visualización (15 min)
- ✅ Validación de tipo y tamaño en frontend y backend
- 🚫 Bucket privado — nunca se exponen credenciales al cliente

---

## 📁 Estructura del Proyecto
mi-lab-s3/
├── backend/
│   ├── server.js          # API con Express + AWS SDK v3
│   ├── package.json       # Dependencias
│   ├── .env               # Credenciales (NO subir a Git)
│   └── .gitignore         # Archivos ignorados
└── frontend/
├── index.html         # Interfaz de usuario
├── app.js             # Lógica del cliente
└── styles.css         # Estilos

---

## 🚀 Requisitos Previos

- Node.js 18+
- Cuenta de AWS activa
- AWS CLI instalado y configurado
- Bucket S3 creado con versionado y cifrado SSE-S3

---

## ⚙️ Configuración en AWS

### 1. Crear el bucket S3
```bash
# Crear bucket (reemplaza con tu nombre)
aws s3 mb s3://lab-imagenes-<apellido>-<fecha> --region us-east-1

# Crear carpetas lógicas
aws s3api put-object --bucket lab-imagenes-<apellido>-<fecha> --key originales/
aws s3api put-object --bucket lab-imagenes-<apellido>-<fecha> --key miniaturas/
aws s3api put-object --bucket lab-imagenes-<apellido>-<fecha> --key temporal/
```

### 2. Configurar política de bucket (forzar HTTPS)
En AWS Console → S3 → tu bucket → Permisos → Política de bucket:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyInsecureConnections",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::lab-imagenes-<apellido>-<fecha>",
        "arn:aws:s3:::lab-imagenes-<apellido>-<fecha>/*"
      ],
      "Condition": {
        "Bool": { "aws:SecureTransport": "false" }
      }
    }
  ]
}
```

### 3. Configurar CORS en el bucket
En AWS Console → S3 → tu bucket → Permisos → CORS:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["PUT", "GET", "DELETE", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

### 4. Crear usuario IAM con permisos mínimos
En AWS Console → IAM → Usuarios → Crear usuario → Adjuntar política:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AccesoLecturaEscrituraBucket",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::lab-imagenes-<apellido>-<fecha>",
        "arn:aws:s3:::lab-imagenes-<apellido>-<fecha>/*"
      ]
    }
  ]
}
```

---

## 🛠️ Instalación y Ejecución

### 1. Clonar el repositorio
```bash
git clone https://github.com/Mayela3018/lab-s3-galeria-imagenes.git
cd lab-s3-galeria-imagenes
```

### 2. Instalar dependencias del backend
```bash
cd backend
npm install
```

### 3. Configurar variables de entorno
Crea el archivo `backend/.env`:
```env
AWS_REGION=us-east-1
S3_BUCKET=lab-imagenes-<apellido>-<fecha>
AWS_ACCESS_KEY_ID=TU_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=TU_SECRET_KEY
PORT=3000
```

### 4. Iniciar el backend
```bash
node server.js
# API escuchando en :3000
```

### 5. Abrir el frontend
Abre `frontend/index.html` con Live Server en VS Code o doble clic en el archivo.

---

## 🔐 Seguridad Implementada

| Medida | Descripción |
|--------|-------------|
| Bucket privado | Block all public access activado |
| HTTPS forzado | Política de bucket con aws:SecureTransport |
| Cifrado SSE-S3 | Cifrado en reposo automático |
| Presigned URLs | Acceso temporal y controlado |
| IAM mínimo | Solo 4 acciones necesarias |
| Validación doble | Frontend + Backend validan tipo y tamaño |
| .env ignorado | Credenciales nunca en Git |

---

## 📸 Pruebas Realizadas

- ✅ Subir imagen JPG/PNG/WEBP y ver en galería
- ✅ Bloqueo de archivos no permitidos (.exe, .pdf)
- ✅ Bloqueo de archivos mayores a 5 MB
- ✅ Presigned URL expira a los 15 minutos
- ✅ Sin credenciales AWS en el código frontend
- ✅ PUT directo al endpoint de S3 (no pasa por backend)

---

## 🧹 Limpieza de Recursos

Al terminar, elimina todos los recursos para evitar costos:

```bash
# Vaciar el bucket
aws s3 rm s3://lab-imagenes-<apellido>-<fecha> --recursive

# Eliminar el bucket
aws s3 rb s3://lab-imagenes-<apellido>-<fecha>
```

También desde AWS Console:
- IAM → Desactivar y eliminar Access Keys
- IAM → Eliminar usuario app-imagenes-user

---

## 📚 Referencias

- [Amazon S3 User Guide](https://docs.aws.amazon.com/AmazonS3/latest/userguide/)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/)
- [IAM Policy Reference](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies.html)
- [S3 Security Best Practices](https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html)

---

## 👩‍💻 Autora

**Mayela Ticona**
Desarrollo de Soluciones en la Nube - TECSUP 2026
