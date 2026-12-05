"""Cooktop recess, viewed facing -Z. The adjacent sink cabinet is on the right (+X)."""
import numpy as np
from fixture_details import box, grid, turned

# Linear RGB, metallic factor, roughness and opacity. Packaging is unbranded.
FINISH = {
    'pier': (.63,.62,.57,0,.58,1), 'grout': (.41,.41,.39,0,.85,1),
    'clear-bin': (.35,.41,.44,0,.28,.23), 'bin-rim': (.44,.52,.56,0,.28,.54),
    'bin-base': (.19,.22,.23,0,.32,.49),
    'bottle': (.38,.62,.78,0,.22,.38), 'blue-cap': (.045,.16,.39,.02,.4,1),
    'kraft': (.25,.15,.071,0,.72,1), 'ink': (.065,.092,.10,0,.55,1),
    'paper': (.53,.39,.21,0,.67,1), 'cream-wrap': (.81,.79,.61,0,.40,1),
    'leaf-wrap': (.34,.53,.095,.02,.38,1), 'red-wrap': (.65,.065,.026,.02,.36,1),
    'orange-wrap': (.81,.32,.035,.02,.4,1), 'yellow-wrap': (.85,.66,.09,.01,.50,1),
}

def skin(points):
    """Connect closed rings with smooth normals across the seam."""
    along = np.gradient(points,axis=1)
    along[:,0] = along[:,-1] = points[:,1]-points[:,-2]
    normal = np.cross(along,np.gradient(points,axis=0))
    normal /= np.maximum(np.linalg.norm(normal,axis=2,keepdims=True),1e-12)
    return grid(points,normal)

def rounded_ring(width,depth,r,y,bx,bz):
    points = []
    for sx,sz,start in [(1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)]:
        a=np.deg2rad(np.linspace(start,start+90,9))
        points.extend(zip(bx+sx*(width/2-r)+r*np.cos(a),np.full_like(a,y),
                          bz+sz*(depth/2-r)+r*np.sin(a)))
    return np.array([*points,points[0]])[::-1]

def packet(emit,center,size,tilt,yaw,body,label):
    """Heat-sealed pillow pouch, with tapered side seams and a folded, crimped top."""
    w,h,d=size
    a,b=np.deg2rad([tilt,yaw])
    tilt_matrix=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
    yaw_matrix=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]])
    rotate=yaw_matrix @ tilt_matrix
    v,u=np.meshgrid(np.linspace(0,1,21),np.linspace(-1,1,25),indexing='ij')
    waist=.92+.08*np.sin(np.pi*v)
    puff=np.maximum(0,1-u*u)**.62*np.maximum(0,np.sin(np.pi*np.clip((v-.04)/.90,0,1)))**.52
    crease=1-.20*np.cos(5*u+6*v)**8
    for side in [-1,1]:
        points=np.stack((w*u*waist/2,h*(v-.5)+.0035*u*np.cos(v*3),
                         side*d*.5*puff*crease+.005*np.sin(13*u+3*v)*(1-puff)),axis=2)
        points=points@rotate.T+center
        if side<0: points=points[:,::-1]
        norm=np.cross(np.gradient(points,axis=1),np.gradient(points,axis=0))
        norm/=np.maximum(1e-12,np.linalg.norm(norm,axis=2,keepdims=True))
        for first,last,mat in [(0,1,label),(1,5,body),(5,12,label),(12,19,body),(19,20,body)]:
            emit('kitchen-bin',mat,grid(points[first:last+1],norm[first:last+1]))

def add_recess(emit):
    def block(key,mat,center,size,radius=.003):
        emit(key,mat,box(center,size,radius))
    # Return on the fascia and a tiled support under the left end of the stone.
    block('fixed-1','counter-stone',(1.499,.597,5.323),(1.048,.044,.036))
    block('fixed-1','grout',(1.090,.3065,5.080),(.155,.601,.438))
    for y,h in [(.138,.261),(.443,.342)]:
        block('fixed-1','pier',(1.09,y,5.080),(.161,h,.444))
    # At the step, the white side continues up to the underside of the slab.
    block('fixed-1','cabinet',(2.012,.311,5.084),(.020,.610,.488))

    bx,bz=1.687,5.192
    def shell(mat,sections):
        rings=[rounded_ring(w,d,r,y,bx,bz) for y,w,d,r in sections]
        emit('kitchen-bin',mat,skin(np.stack(rings)))
    block('kitchen-bin','clear-bin',(bx,.012,bz),(.540,.012,.361),.005)
    shell('bin-base',[(.009,.536,.357,.025),(.014,.544,.365,.027),(.030,.551,.372,.029)])
    shell('clear-bin',[(.008,.535,.356,.025),(.023,.550,.371,.029),
                       (.345,.605,.423,.032),(.373,.614,.431,.035)])
    shell('bin-rim',[(.358,.612,.431,.032),(.363,.623,.443,.036),(.376,.626,.445,.037),
                     (.380,.621,.440,.036),(.380,.604,.424,.031),(.370,.604,.424,.031)])
    # A U-shaped moulding follows the sloping front wall below the rolled lip.
    t=np.linspace(0,np.pi,29)
    def lip_point(a):
        y=.351-.196*np.sin(a)
        return np.array([bx+.168*np.cos(a),y,bz+.187+.027*(y/.37)])
    for a,b in zip(t,t[1:]):
        p,q=lip_point(a),lip_point(b); length=np.linalg.norm(q-p)
        emit('kitchen-bin','bin-rim',turned(p,q-p,[(0,.0016),(length,.0016)],8))

    # Loose packets sit at different depths. Their contents travel with the removable bin.
    for ctr,size,tilt,yaw,body,label in [
        ((1.493,.072,5.316),(.092,.199,.053),78,5,'kraft','ink'),
        ((1.690,.075,5.325),(.099,.199,.050),-75,-3,'paper','kraft'),
        ((1.880,.077,5.283),(.084,.153,.063),74,25,'kraft','orange-wrap'),
        ((1.558,.103,5.096),(.119,.223,.080),56,30,'paper','ink'),
        ((1.775,.092,5.055),(.113,.202,.067),-68,-8,'cream-wrap','leaf-wrap'),
        ((1.475,.173,5.283),(.133,.159,.071),61,12,'yellow-wrap','red-wrap'),
        ((1.640,.160,5.309),(.157,.168,.063),-39,4,'leaf-wrap','cream-wrap'),
        ((1.826,.171,5.280),(.169,.225,.068),55,-17,'orange-wrap','paper'),
        ((1.923,.182,5.244),(.102,.282,.057),-14,22,'cream-wrap','paper'),
        ((1.577,.245,5.216),(.133,.331,.066),-13,-12,'red-wrap','paper'),
        ((1.699,.300,5.153),(.174,.369,.087),-25,27,'kraft','cream-wrap'),
        ((1.813,.284,5.137),(.158,.368,.075),-23,-21,'leaf-wrap','cream-wrap'),
        ((1.475,.283,5.066),(.117,.248,.056),11,14,'yellow-wrap','cream-wrap'),
        ((1.914,.246,5.074),(.113,.277,.060),10,12,'cream-wrap','blue-cap'),
    ]:
        packet(emit,np.array(ctr),size,tilt,yaw,body,label)
    # Ribbed water bottle lying on the left, cap towards the aisle.
    origin=np.array([1.454,.244,5.285]); axis=np.array([.146,.363,-.92]); axis/=np.linalg.norm(axis)
    profile=[(.014,.014),(.031,.014),(.044,.025),(.055,.035)]
    for y in np.linspace(.062,.167,6): profile.extend([(y,.035),(y+.003,.033),(y+.007,.036)])
    profile.extend([(.185,.035),(.190,.031),(.190,.001)])
    for mat,sections in [('bottle',profile),('blue-cap',[(0,0),(0,.015),(.016,.015),(.016,0)]),
                         ('blue-cap',[(.091,.0362),(.131,.0362)])]:
        emit('kitchen-bin',mat,turned(origin,axis,sections))
