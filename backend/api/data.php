<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/database.php';
if (empty($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['success'=>false,'message'=>'Silakan login kembali.']); exit; }
$uid=(int)$_SESSION['user_id']; $role=$_SESSION['role'] ?? '';
$cats=$pdo->query('SELECT id, nama_kategori FROM categories ORDER BY nama_kategori')->fetchAll(PDO::FETCH_ASSOC);
$sql="SELECT c.id,c.user_id,c.category_id,c.judul,c.deskripsi,c.lokasi,c.status,c.created_at,u.nama AS reporter,cat.nama_kategori,
 (SELECT cp.nama_file FROM complaint_photos cp WHERE cp.complaint_id=c.id ORDER BY cp.id DESC LIMIT 1) AS photo
 FROM complaints c JOIN users u ON u.id=c.user_id JOIN categories cat ON cat.id=c.category_id";
if ($role==='mahasiswa') { $sql.=' WHERE c.user_id=?'; $stmt=$pdo->prepare($sql.' ORDER BY c.created_at DESC'); $stmt->execute([$uid]); }
else { $stmt=$pdo->query($sql.' ORDER BY c.created_at DESC'); }
$rows=$stmt->fetchAll(PDO::FETCH_ASSOC);
$map=['menunggu'=>'Baru','diproses'=>'Diproses','ditindaklanjuti'=>'Ditindaklanjuti','selesai'=>'Selesai','ditolak'=>'Ditolak'];
$complaints=[]; foreach($rows as $r){ $complaints[]=['id'=>(int)$r['id'],'code'=>'PGD-'.date('Y',strtotime($r['created_at'])).'-'.str_pad((string)$r['id'],6,'0',STR_PAD_LEFT),'userId'=>(int)$r['user_id'],'reporter'=>$r['reporter'],'category'=>$r['nama_kategori'],'location'=>$r['lokasi'],'title'=>$r['judul'],'description'=>$r['deskripsi'],'photo'=>$r['photo'] ? ('backend/uploads/'.rawurlencode(basename($r['photo']))) : '', 'createdAt'=>date('c',strtotime($r['created_at'])),'status'=>$map[$r['status']] ?? 'Baru']; }
$uSql="SELECT cu.id,cu.complaint_id,cu.status,cu.keterangan,cu.created_at,us.nama FROM complaint_updates cu JOIN users us ON us.id=cu.user_id";
if($role==='mahasiswa'){ $uSql.=' JOIN complaints c ON c.id=cu.complaint_id WHERE c.user_id=?'; $us=$pdo->prepare($uSql.' ORDER BY cu.created_at ASC'); $us->execute([$uid]); }
else { $us=$pdo->query($uSql.' ORDER BY cu.created_at ASC'); }
$updates=[]; foreach($us->fetchAll(PDO::FETCH_ASSOC) as $r){$updates[]=['id'=>(int)$r['id'],'complaintId'=>(int)$r['complaint_id'],'status'=>$map[$r['status']]??'Baru','note'=>$r['keterangan'],'by'=>$r['nama'],'at'=>date('c',strtotime($r['created_at']))];}
$users=[]; if($role==='admin'){ $users=$pdo->query('SELECT id,nama,username,role FROM users ORDER BY nama')->fetchAll(PDO::FETCH_ASSOC); $users=array_map(fn($u)=>['id'=>(int)$u['id'],'name'=>$u['nama'],'username'=>$u['username'],'role'=>$u['role']],$users); }
echo json_encode(['success'=>true,'categories'=>array_column($cats,'nama_kategori'),'complaints'=>$complaints,'updates'=>$updates,'users'=>$users]);
