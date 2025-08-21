let roads=[
    "Alice's House-Bob's House",
    "Alice's House-Cabin",
    "Alice's House-Post Office",
    "Bob's House-Town Hall",
    "Daria's House-Ernie's House",
    "Daria's House-Town Hall",
    "Ernie's House-Grete's House",
    "Grete's House-Farm",
    "Grete's House-Shop",
    "Marketplace-Farm",
    "Marketplace-Post Office",
    "Marketplace-Shop",
    "Marketplace-Town Hall",
    "Shop-Town Hall"
]

function buildGraph(edges){
    let graph=Object.create(null);

    function addEdge(from,to){
        if(graph[from]==null){
            graph[from]=[to];
        }else{
            graph[from].push(to);
        }
    }
    for(let [from,to] of edges.map(r=>r.split("-"))){
        addEdge(from,to);
        addEdge(to,from);
    }
    return graph;
}

let roadGraph=buildGraph(roads);
console.log(roadGraph);

class VillageState{
    constructor(place,parcels,from,to){
        this.place=place;
        this.parcels=parcels;
        this.from=from;
        this.to=roadGraph[this.place];
    }
    move(destination){
        if(!roadGraph[this.place].includes(destination)){
            return this;
        }else{
            let parcels=this.parcels.map(p=>{
                if(p.place!=this.place){
                    return p;
                }
                return {place:destination,address:p.address}
            }).filter(p=>p.place!=p.address);
            return new VillageState(destination,parcels,this.place);
        }
    }
}
let first=new VillageState("Post Office",[{place:"Marketplace",address:"Bob's House"}])
let next=first.move("Marketplace");
console.log(next);

let next0=next.move("Town Hall")
console.log(next0);

let next1=next0.move("Bob's House");
console.log(next1);

function runRobot(state,robot,memory){
    for(let turn=0;;turn++){
        if(state.parcels.length==0){
            console.log(`Done in ${turn} turns`);
            break;
        }
        let action=robot(state,memory);

        state=state.move(action.direction);

        memory=action.memory;

        console.log(`Moved to ${action.direction}.`);
        
    }
}

function randomPick(array){
    let choice=Math.floor(Math.random()*array.length);
    return array[choice];
}

function randomRobot(state){
    return {direction:randomPick(roadGraph[state.place])}
}

VillageState.random=function(parcelCount=5){
    let parcels=[];

    for(let i=0;i<parcelCount;i++){
        let address=randomPick(Object.keys(roadGraph));
        let place
        do{
            place=randomPick(Object.keys(roadGraph));
        }while(place==address);
        parcels.push({place,address});
    }
    return new VillageState(randomPick(Object.keys(roadGraph)),parcels)
}



const mailRoute = [
    "Alice's House", "Cabin", "Alice's House", "Bob's House",
    "Town Hall", "Daria's House", "Ernie's House",
    "Grete's House", "Shop", "Grete's House", "Farm",
    "Marketplace", "Post Office"
    ];

    function routeRobot(state,memory){
if(memory.length==0){
    memory=mailRoute;
}
return {direction:memory[0],memory:memory.slice(1)}
    }
    runRobot(VillageState.random(),routeRobot,[])

    function findRoute(graph,from,to){
        let work=[{at:from,route:[]}]

        for(let i=0;i<work.length;i++){
            let {at,route}=work[i];

            for(let place of graph[at]){
                if(place==to){
                    return route.concat(place);
                }
                if(!work.some(p=>p.at==place)){
                    work.push({at:place,route:route.concat(place)})
                }
            }
        }
    }
    console.log(findRoute(roadGraph,"Cabin","Shop"));
    
    function goalOrientedRobot({place,parcels},route){
        if(route.length==0){
            let parcel=parcels[0];

            if(place!=parcel.place){
                route=findRoute(roadGraph,place,parcel.place);
            }else{
                route=findRoute(roadGraph,parcel.place,parcel.address);
            }
        }
        return {direction:route[0],memory:route.slice(1)}
    }

    console.log(goalOrientedRobot({place:"Cabin",parcels:[{place:"Shop",address:"Grete's House"}]},[]));
    console.log(goalOrientedRobot({place:"Shop",parcels:[{place:"Shop",address:"Grete's House"}]},[]));
    runRobot(new VillageState("Cabin",[{place:"Shop",address:"Grete's House"}]),goalOrientedRobot,[])

    // Ex1:->

    function countSteps(state,robot,memory){
        for(let step=0;;step++){
            if(state.parcels.length==0){
                return step;
            }
           let action=robot(state,memory)       

           state=state.move(action.direction);

           memory=action.memory;
        }
    }

    function compareRobots(robot1,memory1,robot2,memory2){
        let total1=0,total2=0;

        for(let i=0;i<100;i++){
            let state=VillageState.random();

            total1+=countSteps(state,robot1,memory1);
            total2+=countSteps(state,robot2,memory2);
        }
        console.log(`Robot1 needs ${total1/100} steps per task.`);
        console.log(`Robot2 needs ${total2/100} steps per task.`);
    }

    compareRobots(randomRobot,[],routeRobot,[]);

    // Ex2:->

    function lazyRobot({place,parcels},route){
        if(route.length==0){
            let routes=parcels.map(parcel=>{
                if(place!=parcel.place){
                    return {route:findRoute(roadGraph,place,parcel.place),pickUp:true}
                }else{
                    return {route:findRoute(roadGraph,parcel.place,parcel.address),pickUp:false}
                }
            })
            function score({route,pickUp}){
                return (pickUp?0.5:0)-route.length;
            }
            route=routes.reduce((a,b)=>score(a)>score(b)?a:b).route;
        }
        return {direction:route[0],memory:route.slice(1)}
    }
    console.log(goalOrientedRobot({place:"Alice's House",parcels:[{place:"Grete's House",address:"Cabin"}]},[]));
    console.log(goalOrientedRobot({place:"Grete's House",parcels:[{place:"Grete's House",address:"Cabin"}]},[]));
    runRobot(new VillageState("Alice's House",[{place:"Grete's House",address:"Cabin"}]),lazyRobot,[])

    // Ex3:->

    class PGroup{
        #members;
        constructor(members){
            this.#members=members;
        }

        add(value){
            if(this.has(value)){
                return this;
            }
            return new PGroup(this.#members.concat([value]));
        }

        delete(value){
            if(!this.has(value)){
                return this;
            }
            return new PGroup(this.#members.filter(item=>item!==value))
        }

        has(value){
            return this.#members.includes(value)
        }

        static empty=new PGroup([])

        get members(){
            return this.#members;
        }
    }

    let pFirst=new PGroup([]);
    let nxt=pFirst.add("A for apple");
    
    console.log(nxt.has("A for apple"));
    
    
    let a=PGroup.empty.add("a");

    let ab=a.add("b");

    console.log(ab.members);
    
    let b=ab.delete("a");
    console.log(b.members);

    let c=b.add('a')
    console.log(c.members);
    
    let d=c.add('b')
    console.log(d.members);

    
    