"""Room-specific manufactured parts. All dimensions below are metres, in world axes."""
import numpy as np

ITEMS = {
    'living-tv': ('黑色电视架', 'table'), 'living-tv-screen': ('平板电视', 'small'),
    'living-pc': ('客厅白桌', 'table'), 'living-monitor': ('桌面显示器', 'small'),
    'living-input': ('客厅键盘与鼠标', 'small'), 'closet-input': ('工作桌键鼠与桌垫', 'small'),
    'closet-tower': ('桌下电脑主机', 'small'), 'closet-laptop-stand': ('笔记本斜托', 'small'),
    'bath-heater': ('壁挂式热水器', 'fixture'), 'kitchen-fan-cabinet': ('排气窗旁转角吊柜', 'fixture'),
    'kitchen-bin': ('灶下收纳箱', 'small'),
    'bed-vanity-mirror': ('梳妆台镜与底座', 'small'), 'bed-vanity-chair': ('梳妆椅', 'seat'),
}
DOORS = {'fixed-13': .976, 'fixed-14': .895, 'fixed-15': .91, 'fixed-16': .929, 'fixed-17': .901}
OPEN = {'living-pc','living-tv','closet-desk','fixed-1','fixed-2','closet-monitor',
        'closet-input','closet-laptop-stand','living-monitor','living-input','living-tv-screen',
        'living-console','living-lamp','living-device','bath-stool','fixed-5','bed-desk','bed-bed',
        'bed-shelf','bed-board','closet-cart','closet-mirror','closet-rail','closet-chair','fixed-0',
        'fixed-6','bed-curtain','closet-seat','closet-ward','living-rack','living-bench','kitchen-plant'}
# RGB in linear light, followed by metalness and roughness.
MATERIAL = {'ivory': (.84,.80,.60,.015,.24), 'controls': (.027,.034,.052,.05,.34),
            'linen': (.65,.586,.49,.01,.68), 'mirror': (.65,.73,.76,.85,.13),
            'ash': (.74,.75,.71,.02,.50), 'steel': (.49,.51,.52,.83,.24), 'chrome': (.68,.70,.68,.78,.21),
            'shadow': (.053,.057,.058,.25,.45),'plastic': (.81,.82,.79,.02,.32),
            'enamel': (.88,.885,.85,.04,.27),'cabinet': (.69,.71,.675,.02,.48),
            'tote': (.34,.405,.395,.00,.55),'rubber': (.029,.035,.035,.00,.73),
            'keys': (.07,.077,.08,.02,.52), 'led': (.14,.48,.34,.07,.30)}

def group(key, name, pts):
    n = name.split('.')[0]
    if key == 'shell':
        if n in ('门内球形把手轴','缎面圆门把','走廊门球形执手','外侧圆执手','门把手','门球把手','门把手座',
                 '厨房端圆形管座','客厅端圆形管座','晾衣不锈钢圆管','门上横档中央安装片',
                 '壁挂加热器','黑色操作面窗') or n.startswith('厨房长灯'):
            return None
        if n == '圆形锁具饰盖' and pts[:,1].mean()<1: return None
        if n in ('圆形锁具饰盖','门板压线','竖压线','外侧门扇竖线','外面板压线','中横门板压线') and np.max(np.abs(pts[:,0]))<.10 and pts[:,2].min()>1.85 and pts[:,2].max()<2.75:
            return 'fixed-17'
        if n == '走廊门上长镜': return 'fixed-16'
        if n == '接水弯管': return 'bath-heater'
    if key == 'fixed-5' and n in ('坐圈','淡黄盖板','水箱','水箱盖'): return None
    if key == 'bath-stool' and n in ('两侧踏面','前横踏面'): return None
    if key == 'fixed-1' and n not in ('侧挡水条','棕色料理台'): return None
    screen = n in ('屏幕底座','屏幕外框','屏幕显示面','显示器支柱')
    if key == 'living-tv' and screen: return 'living-tv-screen'
    if key == 'living-pc':
        if screen: return 'living-monitor'
        if n == '键盘': return 'living-input'
    if key == 'closet-desk':
        if n in ('主机面盖','桌下主机'): return 'closet-tower'
        if n in ('深色桌垫','键盘底盘','键盘键列','鼠标'): return 'closet-input'
        if n == '笔记本斜托': return 'closet-laptop-stand'
    return key

def refine(pts, key, name):
    n = name.split('.')[0]
    # Keep visible clearances around bases, casters, appliance feet and cabinet faces.
    nudges = {'living-monitor': (.044,0), 'closet-monitor': (.030,0),
              'living-device': (-.015,-.23), 'living-bench': (0,.052),
              'living-lamp': (-.02,-.014), 'living-console': (-.075,0), 'living-plant': (-.075,0),'closet-mirror': (-.055,0),'closet-seat': (0,-.007),
              'bed-shelf': (0,.12), 'bed-board': (0,.12), 'bed-lamp': (0,.026),'kitchen-washer': (-.007,0)}
    if key == 'bed-desk':
        if n == '收纳台下层': pts[:,1] += .437
        if name == '白台面侧板.001':
            # Open the approach from the short end. Put its support along the back edge.
            x,z = pts[:,0].copy(),pts[:,2].copy()
            pts[:,0] = .577+(z+2.9365)
            pts[:,2] = -3.086+(x-.747)
    if key in nudges:
        dx,dz=nudges[key];pts[:,0]+=dx;pts[:,2]+=dz
    if key=='kitchen-plant':
        # The pot stays on the fridge. Turn the trailing growth toward the open aisle.
        if n in ('叶梗','心形叶片'):pts[:,2]-=np.maximum(pts[:,2]-6.184,0)*.56
    if key=='bath-stool' and n=='两侧踏面':
        pts[:,2] += np.interp(pts[:,2],[4.1085,4.1955,4.4145,4.5015],[0,-.015,.015,0])
    if key=='closet-curtain':pts[:,1]+=.043*np.clip((1.67-pts[:,1])/1.137,0,1)
    if key=='bed-curtain':
        hem = np.clip((.86-pts[:,0])/.06,0,1)*np.clip((2.14-pts[:,1])/1.712,0,1)
        pts[:,1]+=.35*hem
        # At chair height the centre fold hangs behind the chair back against the window.
        if .79 < pts[:,0].mean() < 1.24:
            pts[:,2] -= .103*np.clip((1.34-pts[:,1])/.54,0,1)
        # The gathered edge hangs behind the desk fan.
        pts[:,2]-=.115*np.clip((1.66-pts[:,1])/.48,0,1)*np.clip((.86-pts[:,0])/.06,0,1)
        pts[:,2] = np.maximum(pts[:,2], -3.113)
    if key=='fixed-2' and n in ('白色复合台面','台面后挡水'):pts[:,0]=np.minimum(pts[:,0],2.023)
    if key=='fixed-1':pts[:,0]=np.minimum(pts[:,0],2.023)
    if key in ('fixed-1','kitchen-hob'): pts[:,1] -= .075
    if key in ('living-pc','living-monitor','living-input'): pts[:,2] += .025
    if key in ('living-stool','living-piano'): pts[:,2] += .060
    if key=='living-piano':
        y=pts[:,1]
        if n=='谱架': y[:]=.724+(y-.864)*.8
        else: y[:] -= np.interp(y,[.13,.7175],[0,.14])

def grid(points, normals):
    m,n=points.shape[:2]
    a=np.arange((m-1)*n).reshape(m-1,n)[:,:-1].ravel()
    indices=np.stack((a,a+1,a+n+1,a,a+n+1,a+n),axis=1).ravel()
    return points.reshape(-1,3),normals.reshape(-1,3),indices

def combine(meshes):
    p=[];n=[];i=[];offset=0
    for points,normals,indices in meshes:
        p.append(points);n.append(normals);i.append(indices+offset);offset+=len(points)
    return np.concatenate(p),np.concatenate(n),np.concatenate(i)

def box(center,size,radius=.004):
    half=np.array(size)/2; radius=min(radius,min(half)*.9)
    inner=half-radius
    faces=[]
    for axis in range(3):
        u,v=(axis+1)%3,(axis+2)%3
        for sign in (-1,1):
            def edges(k):
                return np.r_[np.linspace(-half[k],-inner[k],4),np.linspace(inner[k],half[k],4)]
            U,V=np.meshgrid(sign*edges(u),edges(v))
            plane=np.zeros((*U.shape,3));plane[:,:,axis]=sign*half[axis];plane[:,:,u]=U;plane[:,:,v]=V
            core=np.clip(plane,-inner,inner)
            normal=plane-core;normal/=np.linalg.norm(normal,axis=2)[:,:,None]
            faces.append(grid(center+core+radius*normal,normal))
    return combine(faces)

def turned(origin, axis, profile, segments=36):
    """Axial distance and radii describe a closed turned part including end caps."""
    axis=np.array(axis,dtype=float); axis/=np.linalg.norm(axis)
    ref=np.eye(3)[np.argmin(abs(axis))]
    u=np.cross(ref,axis);u/=np.linalg.norm(u);v=np.cross(axis,u)
    t=np.linspace(0,2*np.pi,segments+1)
    radial=np.outer(np.cos(t),u)+np.outer(np.sin(t),v)
    axial,rad=np.array(profile).T
    p=np.asarray(origin)+axial[:,None,None]*axis+rad[:,None,None]*radial
    da,dr=np.gradient(axial),np.gradient(rad)
    norm=da[:,None,None]*radial-dr[:,None,None]*axis
    norm/=np.maximum(1e-10,np.linalg.norm(norm,axis=2)[:,:,None])
    return grid(p,norm)

def knobs(emit, key, points, matrix):
    tangent=matrix[:3,0].copy();tangent/=np.linalg.norm(tangent)
    normal=np.cross(tangent,[0,1,0])
    u=points@tangent;v=points@normal
    latch=tangent*(u.max()-.060)+np.array([0,DOORS[key],0])
    for sign in (-1,1):
        axis=normal*sign
        origin=latch+normal*(v.max() if sign>0 else v.min())
        # Pressed rose, neck with finger clearance, hollow spherical grip with domed tip.
        emit(key,'steel',turned(origin,axis,[(-.001,0),(-.001,.029),(.002,.032),(.006,.032),(.008,.028),(.008,0)]))
        emit(key,'chrome',turned(origin,axis,[(.005,0),(.005,.016),(.011,.015),(.020,.011),(.026,.014),(.031,.019),
                    (.037,.0235),(.045,.026),(.053,.025),(.060,.022),(.066,.015),(.069,.008),(.070,0)]))

def extras(emit):
    def block(key,mat,center,size,r=.004): emit(key,mat,box(center,size,r))
    def turn(key,mat,center,axis,profile,seg=36): emit(key,mat,turned(center,axis,profile,seg))
    # Door-end solid band runs from 2.326 m to the ceiling at 2.520 m.
    x,y,z0,z1=.57,(2.326+2.520)/2,2.988,4.752
    for z,sign in [(z0,1),(z1,-1)]:
        turn('architecture','steel',(x,y,z),(0,0,sign),[(0,0),(0,.034),(.004,.034),(.006,.031),(.006,.024),(.018,.022),(.018,0)])
        for dx in (-.026,.026):
            turn('architecture','chrome',(x+dx,y,z+.006*sign),(0,0,sign),[(0,0),(0,.0025),(.001,.002),(.001,0)],16)
    turn('architecture','steel',(x,y,z0),(0,0,1),[(.008,0),(.008,.017),(z1-z0-.008,.017),(z1-z0-.008,0)])
    # Wall brackets seat the five-centimetre stone top. The usable floor remains open.
    for bx in (1.05,1.5,1.95):
        block('fixed-1','steel',(bx,.485,4.85),(.034,.26,.024))
        block('fixed-1','steel',(bx,.61,5.035),(.034,.012,.394))
        a=np.array([bx,.36,4.86]);b=np.array([bx,.605,5.17]);L=np.linalg.norm(b-a)
        turn('fixed-1','steel',a,b-a,[(0,0),(0,.009),(L,.009),(L,0)],12)
    # Four walls, a solid floor and a rolled lip form an open storage tote.
    bx,bz=1.51,5.11
    block('kitchen-bin','tote',(bx,.024,bz),(.445,.031,.31),.012)
    for side in (-1,1):
        block('kitchen-bin','tote',(bx+side*.222,.166,bz),(.015,.29,.32),.006)
        block('kitchen-bin','tote',(bx,.166,bz+side*.155),(.445,.29,.014),.005)
        block('kitchen-bin','plastic',(bx+side*.224,.314,bz),(.022,.018,.337))
        block('kitchen-bin','plastic',(bx,.314,bz+side*.159),(.458,.018,.021))
        block('kitchen-bin','shadow',(bx,.276,bz+side*.164),(.109,.021,.004),.002)
    block('fixed-10','steel',(1.495,1.723,4.997),(.68,.034,.276))
    # L-shaped run shares the door thickness, head and shadow reveal of the existing cupboards.
    k='kitchen-fan-cabinet'
    block(k,'cabinet',(2.262,2.015,4.988),(.498,.55,.31))
    block(k,'cabinet',(2.357,2.015,5.374),(.31,.55,.462))
    block(k,'plastic',(2.255,2.015,5.154),(.482,.542,.018))
    block(k,'plastic',(2.192,2.015,5.376),(.018,.542,.454))
    for p,s in [((2.255,1.759,5.164),(.46,.009,.009)),((2.182,1.759,5.376),(.009,.009,.43))]:
        block(k,'steel',p,s,.002)
    k='bath-heater'
    block(k,'shadow',(2.801,1.801,3.189),(.026,.312,.229),.009)
    block(k,'enamel',(2.747,1.803,3.189),(.127,.348,.258),.022)
    block(k,'plastic',(2.685,1.803,3.189),(.02,.326,.239),.009)
    # The lower dark inset and two bottom feeds are visible in the shower view.
    block(k,'shadow',(2.673,1.729,3.205),(.007,.058,.145),.003)
    block(k,'rubber',(2.669,1.729,3.214),(.002,.037,.076),.0008)
    turn(k,'shadow',(2.674,1.744,3.094),(-1,0,0),[(0,0),(0,.031),(.006,.031),(.006,0)])
    turn(k,'plastic',(2.670,1.744,3.094),(-1,0,0),[(0,0),(0,.026),(.012,.025),(.016,.022),(.016,0)])
    block(k,'shadow',(2.653,1.757,3.094),(.002,.012,.003),.0006)
    for a in np.linspace(-1.95,1.95,9):
        block(k,'shadow',(2.674,1.744+.039*np.cos(a),3.094+.036*np.sin(a)),(.002,.003,.003),.0006)
    block(k,'led',(2.674,1.856,3.19),(.003,.006,.017),.001)
    for zz in (3.1485,3.2595):
        turn(k,'steel',(2.728,1.614,zz),(0,1,0),[(0,0),(0,.015),(.014,.015),(.019,.013),(.024,.013),(.024,0)],6)
    # Desktop keyboard and mouse form a single selectable kit.
    for row in range(5):
        for col in range(15):
            block('living-input','keys',(3.251+row*.018,.716,1.852+col*.0218),
                  (.014,.006,.017),.001)
    block('living-input','shadow',(3.287,.718,2.23),(.073,.031,.047),.014)
    block('living-input','rubber',(3.270,.733,2.23),(.02,.005,.006),.002)
