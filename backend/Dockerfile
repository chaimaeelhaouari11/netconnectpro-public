# Utiliser une image Python légère
FROM python:3.11-slim

# Définir le dossier de travail
WORKDIR /app

# Installer les dépendances système nécessaires
RUN apt-get update && apt-get install -y \
    build-essential \
    pkg-config \
    default-libmysqlclient-dev \
    && rm -rf /var/lib/apt/lists/*

# Copier les fichiers de dépendances
COPY requirements.txt .

# Installer les bibliothèques Python
RUN pip install --no-cache-dir -r requirements.txt

# Créer un utilisateur non-root (requis par Hugging Face Spaces)
RUN useradd -m -u 1000 user
RUN mkdir -p /app/data && chown user:user /app/data
USER user
ENV PATH="/home/user/.local/bin:$PATH"

# Définir le dossier de travail
WORKDIR /app
COPY --chown=user . /app

# Exposer le port par défaut de Hugging Face
EXPOSE 7860

# Commande pour lancer le serveur
CMD uvicorn main:app --host 0.0.0.0 --port 7860
