@echo off
title GrammarPro Master SEO Agent — PC Primary 24/7 + Cloudflare HTTPS Tunnel
cd /d D:\grammarproject\grammar-platform
echo ========================================================================
echo  GrammarPro Master SEO Agent (PC PRIMARY 24/7 + CLOUD STANDBY FAILOVER)
echo  Local HQ : http://127.0.0.1:3855
echo  Tunnel   : Tu dong mo Cloudflare HTTPS & dong bo link len Supabase!
echo ========================================================================
node seo-agent/worker/pc-master-daemon.mjs --with-tunnel
pause
