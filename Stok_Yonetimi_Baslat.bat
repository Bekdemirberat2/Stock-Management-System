@echo off
title Stok Yonetim Sistemi - Baslatici
color 0B
echo Stok Yonetim Sistemi Baslatiliyor... Lutfen bekleyin...

:: Bulunan klasore git
cd /d "%~dp0"

:: Eger sistemde node gibi calistirma hatasi varsa onu kaldir
set ELECTRON_RUN_AS_NODE=

:: Uygulamayi baslat
call npx electron .

:: Eger uygulama cokup kapanirsa, CMD ekranini kapatmayip kullaniciya hatayi goster
if %errorlevel% neq 0 (
    echo.
    echo -------------------------------------------------------------------
    echo UYARI: Uygulama beklenmedik sekilde coktu veya baslatilamadi!
    echo Lutfen yukaridaki kirmizi/beyaz hata mesajlarina (Error) bakin.
    echo -------------------------------------------------------------------
    pause
)
