// k 기호 · w 예시 단어 · id Rachel's English 영상 · t v=모음 c=자음
const SOUNDS=[
["i","see","C5WKc4R7mD4","v"],["ɪ","sit","-km81q6DIlM","v"],["ɛ","bed","xKxV8XfigaE","v"],["æ","cat","-i7-DDAW-ok","v"],
["ɑ","father","DEJGBC4xZzI","v"],["ɔ","law","opMab62SybY","v"],["ʊ","push","phlnzlzCPqE","v"],["u","blue","IwahymIkGJ0","v"],
["ʌ","cup","_63fTgbG-yQ","v"],["ə","about","2BmkUa4Mv60","v"],["ɜ","bird","Ehn6XixUBKs","v"],
["eɪ","say","XOuD6mFr6sQ","v"],["aɪ","buy","rbQtAWNFy2I","v"],["ɔɪ","toy","3cdSvIuTxLY","v"],["aʊ","now","i8KThVR713Q","v"],["oʊ","no","Civ7UBZP99M","v"],["ju","few","3VhF-y1EVoE","v"],
["p","pen","JPUr5MgeDHM","c"],["b","boy","JPUr5MgeDHM","c"],["t","tea","hGZ9GwrNWmU","c"],["d","day","hGZ9GwrNWmU","c"],["ɾ","water","UMps1maxtVo","c"],
["k","key","O_NisgL1dvY","c"],["g","go","O_NisgL1dvY","c"],["f","fan","nR-K3mrHFv0","c"],["v","very","nR-K3mrHFv0","c"],
["θ","think","nlKNo1TGALA","c"],["ð","this","nlKNo1TGALA","c"],["s","sun","xl-7mSeybmI","c"],["z","zoo","xl-7mSeybmI","c"],
["ʃ","she","RxaLKZPPEvY","c"],["ʒ","vision","RxaLKZPPEvY","c"],["tʃ","chair","aqHebuRjO0k","c"],["dʒ","job","aqHebuRjO0k","c"],
["m","me","CoEh8cz-mS4","c"],["n","no","HeMzjC672OA","c"],["ŋ","sing","6ESY7ueSfrc","c"],["h","hat","uOG-4ZjR7ic","c"],
["l","light","FP0jHNoFqWo","c"],["ɹ","red","G_OQjKLvt0E","c"],["w","we","RW94L6606DE","c"],["j","yes","1Yo4BHIIBP8","c"]
].map(([k,w,id,t])=>({k,w,id,t}));
// 사전마다 다르게 쓰는 기호를 위 기호로 맞춘다 (순서대로 바꿈)
const ALIASES=[["ː",""],[":",""],["ʧ","tʃ"],["ʤ","dʒ"],["ɡ","g"],["ɚ","əɹ"],["ɝ","ɜɹ"],["r","ɹ"],["əʊ","oʊ"],["ɫ","l"],["ɒ","ɑ"],["ʍ","w"],["t̬","ɾ"],["ˑ",""],["e","ɛ"],["ɛɪ","eɪ"],["o","ɔ"],["ɔʊ","oʊ"],["a","ɑ"],["ɑɪ","aɪ"],["ɑʊ","aʊ"],["n̩","ən"],["l̩","əl"]];
