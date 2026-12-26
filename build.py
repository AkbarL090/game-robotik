#!/usr/bin/env python3
"""Rakit src/* menjadi index.html. Gagal kalau ada nama fungsi/variabel atas yang bentrok antar modul."""
import re,glob,os,collections,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
files=sorted(glob.glob('src/*.js'));names=collections.defaultdict(list)
for f in files:
    for m in re.finditer(r'^(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)',open(f).read(),re.M):names[m[1]].append(f)
dup={k:v for k,v in names.items() if len(v)>1}
if dup:sys.exit(f'NAMA BENTROK: {dup}')
js="(()=>{\n'use strict';\n"+''.join(open(f).read().rstrip()+'\n' for f in files)
html=f'''<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#1d2b5e">
<title>IQ Robotik Park</title>
<meta name="claude:search" content="Game belajar robotik 3D untuk TK sampai SMP. Pemain mengisi nama, merakit avatar robot, lalu menjelajah plaza 3D berisi 12 gedung sesuai 12 level kurikulum: Kota Mini, Lab Listrik, Lampu Merah, Studio Logika, Drone, Bengkel Garis, Robot Cerdas, Lengan Robot, Kode Lanjut, Gudang AGV, Pabrik Pintar, dan Lab Profesor. Ada bintang, XP, papan peringkat kelas, suara pemandu, dan sertifikat setiap game tamat. Gaya kartun bergaris tinta, warna oranye, kuning, dan biru.">
<style>
{open('src/style.css').read()}</style>
</head>
<body>
{open('src/body.html').read()}<script src="three-iqr.js"></script>
<script>
{js}</script>
</body>
</html>
'''
open('index.html','w').write(html);print('index.html',len(html)//1024,'KB')
