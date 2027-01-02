# Derslerim

Ders notlarımı topladığım, parolayla kilitli kişisel bir site. 29 dersin her birinin kendi 3 boyutlu maskotu var, sitede Sim adında 3 boyutlu bir kedi dolaşıyor, arka planda da lofi müzik çalıyor.

İçerik herkese açık değil. Repo açık ama içindeki ders notları şifreli, parolayı bilmeyen açamaz.

## Nasıl çalışıyor

- **Şifreli içerik:** Sunucuda (GitHub Pages) açık ders notu yok. Notlar `k/` klasöründe şifreli olarak duruyor, dosya adları da içerikten türetilmiş.
- **Kilit ekranı:** Giriş sayfası parolayı alıp Web Crypto API ile PBKDF2 (SHA-256) kullanarak bir anahtar türetiyor. Anahtar tarayıcının IndexedDB'sinde dışarı aktarılamaz şekilde saklanıyor, bu yüzden parola her cihazda bir kez yazılıyor.
- **Şifre çözme:** `sw.js` bir service worker. Sayfa ya da dosya istendiği anda onu AES-GCM ile çözüp tarayıcıya veriyor.
- **3D maskotlar:** `kapi.js` WebGL ile çalışan küçük bir maskot motoru. İçinde kilit ekranındaki robot ve Sim'in modelleri var.
- **Gizlilik:** `robots.txt` ve `noindex` etiketi sitenin arama motorlarında listelenmesini engelliyor.

## Dosyalar

| Dosya | Ne işe yarar |
| --- | --- |
| `index.html`, `giris.html`, `404.html` | Kilit ekranı |
| `sw.js` | Şifreli dosyaları tarayıcıda çözen service worker |
| `kapi.js` | 3D maskot motoru ve modeller (şifresiz) |
| `k/` | Şifreli ders içerikleri |
| `muzik/` | Arka plan müziği |

## Müzik

HoliznaCC0'ın "Winter Lofi" albümünden 5 parça, CC0 (kamu malı) lisanslı. Ayrıntılar `muzik/KAYNAK.txt` dosyasında.

---

**In English:** A personal, password-protected site for my course notes. The notes are stored encrypted (AES-GCM) on GitHub Pages; a service worker decrypts them in the browser with a key derived from the password (PBKDF2) and kept as a non-extractable key in IndexedDB. Includes small WebGL 3D mascots.
