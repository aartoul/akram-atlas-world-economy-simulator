// Derived readout only. Match the model's annual growth convention (the
// average of four annualized quarterly rates), then compound within each
// economic history. Each of its 160 price branches has the same history.
struct OutputSeries {
    double index[Q/4]{}, rate[Q/4]{};
    void addHistory(){
        double level=100.;
        for(int y=0;y<Q/4;y++){
            double growth=0.;
            for(int t=y*4;t<y*4+4;t++)growth+=histories[t].actual/4.;
            level*=1.+growth/100.;
            rate[y]+=growth;
            index[y]+=level;
        }
    }
};
