# SevaVaani is a static web app: a tiny nginx image serves it.
FROM nginx:alpine
COPY index.html styles.css oos.js voice-utils.js app.js /usr/share/nginx/html/
COPY vendor /usr/share/nginx/html/vendor
EXPOSE 80
