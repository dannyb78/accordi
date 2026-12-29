// Fixture sintetica P01/P02: nessun brano o dato Scout reale.
// Le sorgenti sono volutamente omonime nel contesto di raccolte diverse.
export function archiveFixture() {
  const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0')
  const pkg = (n,label) => ({packageId:id(n),label,status:'active'})
  const col = (n,p,label) => ({collectionId:id(n),packageId:id(p),label,status:'active',root:'songs/fixture/'+label})
  const collections = [col(11,1,'A1'),col(21,2,'B1'),col(22,2,'B2'),col(23,2,'B3')]
  const songs = collections.map((c,i) => ({collectionId:c.collectionId,
    entries:i===3?[]:[
      {songId:id(100),name:'Esercizio.crd',raw:'{title:Esercizio}\nTest sintetico '+c.label+' uno.\n'},
      {songId:id(101+i),name:'Altro.crd',raw:'{title:Altro}\nTest sintetico '+c.label+' due.\n'}
    ]}))
  return {packages:{version:1,packages:[pkg(1,'A'),pkg(2,'B')]},collections,songs}
}
