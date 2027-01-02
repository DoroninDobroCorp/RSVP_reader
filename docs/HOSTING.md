# HummingRead: где что лежит и как подключить домен

Актуально на 23.12.2026. Если другие документы в `docs/` или `deploy/` говорят иначе, верить этому: они описывают прежние серверы.

## Где работает сайт

| Что | Где |
| --- | --- |
| Сервер | `ssh server` (пользователь `ubuntu`, IP `31.220.90.37`, IPv6 `2a02:c207:2371:5955::1`), Ubuntu 24.04 |
| Основной адрес | https://hummingread.website/ |
| Второй адрес | https://www.hummingread.website/ |
| Старый адрес для экспорта книг | https://hummingread.31.220.90.37.sslip.io/ |
| Страница «О HummingRead» | https://hummingread.website/about/ |
| Исходники | `/srv/hummingread/source` (git, ветка `work/server-move-20261102`) |
| Готовые версии | `/srv/hummingread/releases/<дата-время>` |
| Версия на сайте | ссылка `/srv/hummingread/current` на одну из них |
| Настройки nginx | `/etc/nginx/sites-available/hummingread`, копия в `deploy/server/nginx-hummingread.conf` |
| Служба импорта статей | `hummingread.service`, порт `127.0.0.1:8081`, копия в `deploy/server/hummingread.service` |
| Репозиторий | `github.com/DoroninDobroCorp/RSVP_reader` |

Страницы отдаёт nginx прямо из `current/dist`. Служба нужна только для импорта статьи по ссылке (`POST /api/article`), данных она не хранит. Базы и секретов у проекта нет: книги и место чтения живут в браузере читателя.

**Git:** правки ведутся в ветке `work/server-move-20261102`. После проверки и выкладки она же отправляется в `main` (`git push origin work/server-move-20261102 work/server-move-20261102:main`, без `--force`, в последнем коммите `[skip ci]`). Репозиторий открытый: пароли, ключи и адреса личных машин в него не класть.

На сервере работают другие проекты. Их файлы в `/etc/nginx`, службы и сертификаты не трогать.

## Как подключить домен

Домен для этого развёртывания — `hummingread.website`. У регистратора Spaceship нужны две A-записи на `31.220.90.37`. Сертификат `hummingread` должен покрывать оба имени. Ниже вместо `example.com` подставить нужный домен.

1. **DNS у регистратора.** Записи `A` для `@` и `www` на `31.220.90.37`. Записи `AAAA` не обязательны; если они уже есть и ведут не сюда, удалить. Проверка:

   ```bash
   dig +short example.com www.example.com
   ```

2. **Сертификат.** Когда DNS заработал. Nginx менять ещё не нужно: проверку по 80-му порту уже обслуживает общий сайт `migration-acme`. Продление автоматическое, nginx после него перезагружается сам.

   ```bash
   sudo certbot certonly --webroot -w /var/www/migration-acme --cert-name hummingread -d example.com -d www.example.com
   ```

3. **Адрес в исходниках.** Он записан в `product.config.json` и в `index.html` (ссылка «О HummingRead»):

   ```bash
   cd /srv/hummingread/source && sed -i 's/hummingread\.website/example.com/g' product.config.json index.html
   ```

4. **Nginx.** В `/etc/nginx/sites-available/hummingread`:
   - в обоих блоках нового домена `server_name example.com www.example.com;`
   - `ssl_certificate /etc/letsencrypt/live/hummingread/fullchain.pem;`
   - `ssl_certificate_key /etc/letsencrypt/live/hummingread/privkey.pem;`

   Старый адрес `hummingread.31.220.90.37.sslip.io` оставить отдельным блоком со старым сертификатом, пока читатели не перенесут книги (см. ниже). Потом сделать с него перенаправление. То же повторить в `deploy/server/nginx-hummingread.conf`.

   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```

5. **Собрать и выложить:**

   ```bash
   bash /srv/hummingread/source/deploy/server/deploy.sh
   ```

6. **Проверить:** главная, `/ru/`, `/es/`, `/about/`, открыть демо, вернуться назад, импортировать статью по ссылке.

### О чём помнить

- **Книги привязаны к адресу.** Браузер хранит библиотеку отдельно для каждого адреса, на новом домене она будет пустой. Для переноса откройте «Библиотека» → «Экспорт» на старом адресе, затем «Импорт» на основном. Адрес с `www` тоже имеет отдельную библиотеку. Поэтому старый адрес нельзя сразу выключать или перенаправлять.
- **Поисковики пока закрыты.** `robots.txt` запрещает индексацию, потому что в `product.config.json` стоит `release.channel: "tester-preview"`. Канал `production` включится, только если там же подтверждены домен и ссылки на магазины приложений. Это решает владелец.
- **iPhone.** Приложение берёт адреса поддержки, политики и импорта статей из `product.config.json` при сборке. Чтобы в нём появился новый домен, его надо пересобрать на Mac.

## Обновить или откатить сайт

Обновить: изменить файлы в `/srv/hummingread/source` и запустить `deploy/server/deploy.sh`. Если новая версия не отвечает, скрипт сам вернёт прежнюю. При каждом изменении файлов читалки поднимать номер версии (`v=66`, `hummingread-reader-v66`) во всех местах, где он встречается, иначе у читателей останутся старые файлы.

Откатить вручную:

```bash
ls /srv/hummingread/releases
```

```bash
ln -sfn /srv/hummingread/releases/НУЖНАЯ /srv/hummingread/.current-next && mv -Tf /srv/hummingread/.current-next /srv/hummingread/current && sudo systemctl restart hummingread
```

Посмотреть службу и ошибки:

```bash
systemctl status hummingread; journalctl -u hummingread -n 50
```

## Как устроено чтение

- `index.html` + `app.js`: сайт, библиотека, загрузка книг.
- `lite.html` + `lite.js` + `lite.css`: читалка, одна и та же для браузера и iPhone. Любая книга на сайте открывается в `lite.html?book=<id>&lang=<язык>`, стрелка назад возвращает на сайт.
- Прежний режим чтения остался: добавить к адресу `?reader=classic`.
- `service-worker.js`: работа без интернета и обновление версий.

## Другие копии

- **Mac владельца, `work_fold/hummingread-ios`:** копия без git. Из неё собирают приложение для iPhone. Модульные тесты (`npm run test:unit`) перезаписывают в ней папки сборки, их запускать в отдельной копии.
- **Второй Mac владельца:** прежнее место сайта, адрес и доступ знает владелец. Там стоит та же версия читалки (`releases/web-20261222-iphone-reader`, предыдущая: `releases/move-20261102-9ec51e4a2294`). Там могут оставаться книги читателей, поэтому адрес не выключали. Исходники в той папке старые, править надо на сервере.
