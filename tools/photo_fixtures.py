"""Furnishings surveyed from object photographs. Coordinates are in metres, Y up."""
import numpy as np
from fixture_details import box, grid, turned

def toilet_cover(origin, length, width, height):
    # The rear is almost square beside the cistern. The nose is narrow and rounded.
    angle = np.linspace(0, 2*np.pi, 65)
    c, s = np.cos(angle), np.sin(angle)
    exponent = np.where(c > 0, .38, .90)
    x = np.sign(c)*abs(c)**exponent * length/2
    z = np.sign(s)*abs(s)**exponent * width/2 * (1+.035*c)
    scales = np.array([.002,.93,.99,1,.988,.94,.76,.48,.002])
    y = np.array([0,0,.10,.36,.63,.78,.90,.97,1])*height
    points = np.stack((scales[:,None]*x, np.broadcast_to(y[:,None],(len(y),len(x))),scales[:,None]*z),axis=2)
    tangent = np.gradient(points,axis=1)
    tangent[:,0] = tangent[:,-1] = points[:,1]-points[:,-2]
    normals = np.cross(np.gradient(points,axis=0),tangent)
    normals /= np.maximum(1e-9,np.linalg.norm(normals,axis=2,keepdims=True))
    # grid() winds along U then V. Reverse the angular traversal for outward winding.
    return grid((points+origin)[:,::-1],normals[:,::-1])

def footboard(emit):
    # Sections describe one moulding with a concave rear edge wrapping round the pedestal.
    u=np.linspace(-1,1,33)
    front=2.1295+.006*(1-u*u)+.016*abs(u)**12
    back=2.337+.0905*abs(u)**3
    z=4.305+.1965*u
    for j in range(len(u)-1):
        a,b=j,j+1
        outline=np.array([[front[a],z[a]],[back[a],z[a]],[back[b],z[b]],[front[b],z[b]]])
        pts=np.array([[x,y,z] for y in [.110,.1385] for x,z in outline])
        faces=[(0,1,2),(0,2,3),(4,6,5),(4,7,6),(0,3,7),(0,7,4),(1,5,6),(1,6,2)]
        if j==0: faces.extend([(0,4,5),(0,5,1)])
        if j==len(u)-2: faces.extend([(3,2,6),(3,6,7)])
        triangles=pts[np.array(faces)]
        normals=np.cross(triangles[:,1]-triangles[:,0],triangles[:,2]-triangles[:,0])
        normals/=np.linalg.norm(normals,axis=1,keepdims=True)
        emit('bath-stool','plastic',(triangles.reshape(-1,3),np.repeat(normals,3,axis=0),np.arange(triangles.size//3)))

def add_parts(emit):
    def block(key, mat, ctr, size, r=.003):
        emit(key, mat, box(ctr,size,r))
    def rod(key,mat,a,b,r):
        a,b=np.array(a),np.array(b)
        length=np.linalg.norm(b-a)
        emit(key,mat,turned(a,b-a,[(0,0),(0,r),(length,r),(length,0)],20))

    # Layered bidet seat and the control pad alongside the shower screen.
    footboard(emit)
    k='fixed-5'
    block(k,'enamel',(2.718,.55,4.305),(.177,.333,.354),.026)
    block(k,'enamel',(2.718,.723,4.305),(.183,.029,.365),.012)
    emit(k,'enamel',toilet_cover((2.466,.383,4.305),.458,.344,.023))
    emit(k,'ivory',toilet_cover((2.466,.405,4.305),.473,.337,.038))
    block(k,'plastic',(2.566,.390,4.126),(.157,.036,.062),.015)
    block(k,'controls',(2.566,.410,4.121),(.151,.006,.053),.010)
    for x,z,r in [(2.516,4.115,.006),(2.534,4.131,.006),(2.552,4.114,.007),(2.573,4.130,.005)]:
        rod(k,'plastic',(x,.413,z),(x,.415,z),r)
    for x in (2.585,2.596,2.607):
        block(k,'led',(x,.414,4.12),(.003,.001,.006),.0004)

    # Rounded tabletop mirror on a separate small organiser, facing the chair (+X).
    k='bed-vanity-mirror'
    block(k,'linen',(.408,.789,-2.964),(.122,.049,.156),.009)
    block(k,'steel',(.410,.832,-2.964),(.016,.055,.024))
    block(k,'shadow',(.408,.934,-2.964),(.016,.163,.197),.007)
    block(k,'mirror',(.417,.935,-2.964),(.003,.149,.181),.0013)
    # The kneehole opens toward the chair. A slim white rail supports the shallow cubby.
    k='bed-desk'
    block(k,'plastic',(.730,.687,-3.080),(.036,.089,.018))
    block(k,'plastic',(.730,.687,-2.793),(.036,.089,.018))
    k='bed-vanity-chair'
    block(k,'linen',(.911,.422,-2.884),(.265,.043,.268),.018)
    for z in (-2.987,-2.781):
        rod(k,'steel',(.790,.020,z),(.815,.401,z),.008)
        rod(k,'steel',(1.043,.020,z),(1.014,.686,z),.008)
    rod(k,'plastic',(1.014,.686,-2.997),(1.014,.686,-2.771),.012)
