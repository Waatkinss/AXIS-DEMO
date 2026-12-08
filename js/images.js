/* AXIS · biblioteca visual centralizada.
   Inicio usa dos fotografías monocromas en las tarjetas principales (assets/images/):
   · habitos → home-habit-tracker.jpg (pista de atletismo)   · core4 → home-core4.jpg (montañista sobre una cima)
   Para cambiar una: indica en `src` otra ruta y ajusta `pos` («x% y%») para el recorte. Si `src` está vacío o falta el archivo,
   se muestra un fondo oscuro. Las demás fotografías de assets/images/ no se usan actualmente. */
window.AXIS_IMAGES={
 cards:{
  habitos:{src:'assets/images/home-habit-tracker.jpg',pos:'50% 50%'},
  core4:{src:'assets/images/home-core4.jpg',pos:'50% 30%'}
 },
 library:[]
};
